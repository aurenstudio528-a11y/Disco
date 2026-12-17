
const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Servidor de solicitações está funcionando!");
});

app.post("/solicitacao", async (req, res) => {
  try {
    const { nome, telefone, plano } = req.body;

    if (
      typeof nome !== "string" ||
      typeof telefone !== "string" ||
      typeof plano !== "string" ||
      !nome.trim() ||
      !telefone.trim() ||
      !["semanal", "mensal", "anual"].includes(plano)
    ) {
      return res.status(400).json({
        sucesso: false,
        mensagem: "Dados inválidos."
      });
    }

    const webhook = process.env.DISCORD_WEBHOOK_URL;

    if (!webhook) {
      return res.status(500).json({
        sucesso: false,
        mensagem: "Servidor não configurado."
      });
    }

    const resposta = await fetch(webhook, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        embeds: [{
          title: "Nova solicitação recebida",
          color: 15541284,
          fields: [
            { name: "Cliente", value: nome.trim().slice(0, 100) },
            { name: "WhatsApp", value: telefone.trim().slice(0, 30) },
            { name: "Plano", value: plano }
          ],
          timestamp: new Date().toISOString()
        }]
      })
    });

    if (!resposta.ok) {
      throw new Error("Falha ao enviar para o Discord.");
    }

    res.json({
      sucesso: true,
      mensagem: "Solicitação enviada com sucesso!"
    });

  } catch (erro) {
    console.error(erro);

    res.status(500).json({
      sucesso: false,
      mensagem: "Não foi possível enviar sua solicitação."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor iniciado na porta ${PORT}`);
});
