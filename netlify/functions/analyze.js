// هذا هو كود الوسيط الذي سيعمل على Netlify
exports.handler = async function(event, context) {
  // التأكد من أن الطلب جاء بطريقة POST
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    // استخراج وصف المشكلة من الطلب القادم من الموقع
    const { prompt } = JSON.parse(event.body);
    const apiKey = process.env.GEMINI_API_KEY; // استدعاء المفتاح السري من Netlify

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    const payload = {
      contents: [{
        parts: [{ text: prompt }]
      }]
    };

    // استدعاء خدمة Gemini من الخادم
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      // إذا حدث خطأ من جهة جوجل، نطبع الخطأ لنعرف السبب
      const errorBody = await response.text();
      console.error('Gemini API Error:', errorBody);
      throw new Error('Failed to call Gemini API');
    }

    const data = await response.json();

    // إرجاع النتيجة إلى الموقع
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    };

  } catch (error) {
    console.error('Error in Netlify function:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal Server Error' }),
    };
  }
};
