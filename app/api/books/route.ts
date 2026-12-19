import { getBooks, InvalidBooksParametersError } from '@/src/lib/books';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const cursor = params.get('cursor');
  const rawLimit = params.get('limit');

  if (
    params.getAll('cursor').length > 1 ||
    params.getAll('limit').length > 1 ||
    (rawLimit !== null &&
      (!/^\d+$/.test(rawLimit) || Number(rawLimit) < 1 || Number(rawLimit) > 50))
  ) {
    return Response.json({ error: 'Invalid pagination parameters.' }, { status: 400 });
  }

  try {
    const page = await getBooks({
      cursor: cursor ?? undefined,
      limit: rawLimit === null ? undefined : Number(rawLimit),
    });
    return Response.json(page);
  } catch (error) {
    if (error instanceof InvalidBooksParametersError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
