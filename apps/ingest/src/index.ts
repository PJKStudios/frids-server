import 'dotenv/config';
import mqtt, { MqttClient } from 'mqtt';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const MQTT_URL  = process.env.MQTT_URL  ?? 'mqtt://localhost:1883';
const MQTT_USER = process.env.MQTT_USER ?? '';
const MQTT_PASS = process.env.MQTT_PASS ?? '';
const MQTT_TOPIC = process.env.MQTT_TOPIC ?? 'frids/vehicle/+/+/scan';

const prisma = new PrismaClient();

const payloadSchema = z.object({
  uid: z.string().min(4),
  ts: z.number().int().optional(),
  // dev/unit/reader may exist in the payload, but your current schema
  // doesn’t have columns for them. Keep them if useful for logs only:
  dev: z.string().optional(),
  unit: z.string().optional(),
  reader: z.string().optional(),
});

function normalizeUid(raw: string) {
  return raw.trim().toUpperCase();
}

function deriveFromTopic(topic: string) {
  // frids/vehicle/<vehicle>/<reader>/scan
  const p = topic.split('/');
  const vehicle = p[2] ?? 'UNKNOWN';
  const reader  = p[3] ?? 'UNKNOWN';
  return { vehicle, reader };
}

function log(...args: any[])    { console.log('[ingest]', ...args); }
function logErr(...args: any[]) { console.error('[ingest:error]', ...args); }

async function main() {
  log(`Starting — MQTT: ${MQTT_URL} | topic: ${MQTT_TOPIC}`);

  const client: MqttClient = mqtt.connect(MQTT_URL, {
    username: MQTT_USER || undefined,
    password: MQTT_PASS || undefined,
    reconnectPeriod: 1500,
    keepalive: 30,
    clean: true,
  });

  client.on('connect', () => {
    log(`Connected — subscribing ${MQTT_TOPIC}`);
    client.subscribe(MQTT_TOPIC, { qos: 0 }, (err) => {
      if (err) logErr('Subscribe error:', err);
    });
  });

  client.on('reconnect', () => log('Reconnecting…'));
  client.on('close', () => log('MQTT connection closed'));
  client.on('error', (e) => logErr('MQTT error:', e));

  client.on('message', async (topic, buf) => {
    const raw = buf.toString('utf8');
    try {
      const { vehicle, reader } = deriveFromTopic(topic);

      let json: unknown;
      try { json = JSON.parse(raw); }
      catch { throw new Error(`Invalid JSON: ${raw}`); }

      const parsed = payloadSchema.parse(json);
      const uid = normalizeUid(parsed.uid);
      const ts = parsed.ts ? new Date(parsed.ts) : new Date();

      // ---- Write ScanEvent (minimal fields your current schema should accept)
      // If your ScanEvent model requires extra fields (e.g., createdAt),
      // add them here. Example:
      // await prisma.scanEvent.create({ data: { uid, ts, createdAt: ts } });
      await prisma.scanEvent.create({
        data: {
          uid,
          // If your model has a timestamp column named "ts" or "time":
          // ts,
          // Or if it only has createdAt as @default(now()), omit ts entirely.
        } as any, // keep flexible if your exact shape differs
      });

      log(`scan uid=${uid} vehicle=${vehicle} reader=${reader}`);
    } catch (e: any) {
      logErr('handle message failed:', e?.message ?? e, 'topic=', topic, 'payload=', raw);
    }
  });

  const shutdown = async (sig: string) => {
    log(`Shutting down (${sig})…`);
    try { client.end(true); } catch {}
    try { await prisma.$disconnect(); } catch {}
    process.exit(0);
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((e) => {
  logErr('Fatal start error:', e);
  process.exit(1);
});
