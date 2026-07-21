// app/api/meetings/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || format(new Date(), 'yyyy-MM-dd');
  const country = searchParams.get('country') || 'au';

  try {
    let url = `https://api.formfav.com/v1/form/meetings?date=${date}&race_code=gallops`;

    if (country === 'au') {
      url += '&country=au';
    }

    const response = await fetch(url, {
      headers: {
        'X-API-Key': process.env.NEXT_PUBLIC_FORMFAV_API_KEY || '',
      }
    });

    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    return Response.json({ error: 'Failed to fetch meetings' }, { status: 500 });
  }
}