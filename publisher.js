const amqp = require("amqplib");
const data = require("./data.json");

const queueName = process.argv[2] || "jobsQueue";

async function connect_rabbitmq() {
  try {
    const connection = await amqp.connect("amqp://localhost:5672");
    const channel = await connection.createChannel();

    // Kalıcı kuyruk
    await channel.assertQueue(queueName, { durable: true });

    // Tüm verileri sırayla kuyruga yolla
    for (const item of data) {
      const message = { description: item.id };
      channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), { persistent: true });
      console.log("Gönderilen Mesaj:", item.id);
    }
  } catch (error) {
    console.error("Publisher Hatası:", error);
  }
}

connect_rabbitmq();
