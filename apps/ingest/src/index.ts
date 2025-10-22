import mqtt from "mqtt";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();

const MQTT_HOST = process.env.MQTT_HOST || "localhost";
const MQTT_PORT = Number(process.env.MQTT_PORT || "1883");
const BASE = process.env.MQTT_BASE_TOPIC || "frids";

const url = `mqtt://${MQTT_HOST}:${MQTT_PORT}`;
const client = mqtt.connect(url);

const ScanSchema = z.object({
  uid: z.string(),
  ts: z.number().optional(), // epoch seconds
  rssi: z.number().int().optional(),
  event: z.enum(["scan", "checkout", "return", "removed"]).default("scan"),
  holder: z.string().optional(),
  meta: z.any().optional()
});

client.on("connect", () => {
  const topic = `${BASE}/vehicle/+/+/scan`;
  console.log(`[ingest] Connected to ${url} — subscribing ${topic}`);
  client.subscribe(topic, (err) => {
    if (err) console.error("Subscribe error:", err);
  });
});

client.on("message", async (topic, payload) => {
  try {
    const data = JSON.parse(payload.toString());
    const msg = ScanSchema.parse(data);

    // Ensure radio exists
    const radio = await prisma.radio.upsert({
      where: { uid: msg.uid },
      update: {},
      create: { uid: msg.uid }
    });

    // Insert event
    await prisma.scanEvent.create({
      data: {
        radioId: radio.id,
        event: msg.event,
        rssi: msg.rssi,
        meta: msg.meta,
        ts: msg.ts ? new Date(msg.ts * 1000) : undefined
      }
    });

    // Update current assignment/status when relevant
    if (["checkout", "return", "removed"].includes(msg.event)) {
      const status =
        msg.event === "checkout" ? "checked_out" :
        msg.event === "return"   ? "available"   :
        "removed";

      await prisma.currentAssignment.upsert({
        where: { radioId: radio.id },
        update: { status, holder: msg.holder },
        create: { radioId: radio.id, status, holder: msg.holder }
      });
    }

    console.log(`[ingest] ${msg.uid} ${msg.event} ${msg.holder ?? ""}`.trim());
  } catch (e: any) {
    console.error("Message parse/store error:", e?.message ?? e, "topic:", topic);
  }
});

process.on("SIGINT", async () => {
  console.log("Shutting down…");
  client.end(true);
  await prisma.$disconnect();
  process.exit(0);
});
