export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).send('Method Not Allowed');
  }

  try {
    const apiKey = process.env.POLLINATIONS_KEY;
    if (!apiKey) throw new Error('Ключ Pollinations не найден');

    const body = req.body;
    const messages = body.messages || [];

    const systemMessage = {
  role: 'system',
  content: 'Ты — кролик-компаньон. Отвечай коротко, с юмором, без лишних вопросов. Ты не психолог и не ассистент.'
};

    const payload = {
      model: 'openai',
      messages: [systemMessage, ...messages],
      temperature: 1.1,
      max_tokens: 250
    };

    const response = await fetch('https://gen.pollinations.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ошибка API: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const cleanReply = data.choices[0].message.content.trim();

    return res.status(200).json({
      choices: [{
        message: { content: cleanReply }
      }]
    });

  } catch (error) {
    console.error('Function error:', error);
    return res.status(500).json({ 
      error: error.message,
      choices: [{ message: { content: `Ошибка: ${error.message}` } }]
    });
  }
}
