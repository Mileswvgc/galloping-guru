// app/api/horses/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');
  const raceNumber = searchParams.get('raceNumber');

  if (!slug || !raceNumber) {
    return Response.json({ error: 'Missing parameters' }, { status: 400 });
  }

  try {
    const today = new Date().toISOString().split('T')[0];
    const url = `https://api.formfav.com/v1/form?date=${today}&track=${slug}&race=${raceNumber}&race_code=gallops&country=au`;

    console.log("Trying FormFav URL:", url);

    const response = await fetch(url, {
      headers: {
        'X-API-Key': process.env.NEXT_PUBLIC_FORMFAV_API_KEY || '',
      }
    });

    const data = await response.json();
    console.log("FormFav Response Status:", response.status);
    console.log("FormFav Data:", JSON.stringify(data, null, 2));

    return Response.json(data);
  } catch (error) {
    console.error("Fetch Error:", error);
    return Response.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}