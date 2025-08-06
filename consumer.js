const amqp = require("amqplib");
const data = require("./data.json");

const queueName = process.argv[2] || "jobsQueue";

async function connect_rabbitmq() {
  try {
    const connection = await amqp.connect("amqp://localhost:5672");
    const channel = await connection.createChannel();

    // Kalıcı kuyruk
    await channel.assertQueue(queueName, { durable: true });

    // Her consumer'a aynı anda sadece 1 mesaj ver
    await channel.prefetch(1);

    console.log("Mesaj bekleniyor...");

    channel.consume(queueName, (message) => {
      try {
        const messageInfo = JSON.parse(message.content.toString());
        const userInfo = data.find(u => u.id === messageInfo.description);

        if (userInfo) {
          console.log("İşlenen kayıt:", userInfo);
          channel.ack(message);
        } else {
          console.warn("Eşleşen kayıt bulunamadı:", messageInfo);
          // İşlenemeyen mesajı işaretle (sil veya kuyruğa bırak)
          channel.nack(message, false, false); // mesaj silinir
        }
      } catch (err) {
        console.error("Mesaj işlenirken hata:", err);
        channel.nack(message, false, false);
      }
    });
  } catch (error) {
    console.error("Consumer Hatası:", error);
  }
}

connect_rabbitmq();
