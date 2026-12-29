const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getErrorMessage(body: unknown, status: number): string {
  if (typeof body === "object" && body !== null && "message" in body) {
    const message = body.message;

    if (typeof message === "string") {
      return message;
    }

    if (Array.isArray(message)) {
      return message.join("\n");
    }
  }

  return `Ocorreu um erro na comunicação com o servidor (${status}).`;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_URL) {
    throw new Error("A variável NEXT_PUBLIC_API_URL não foi configurada.");
  }

  const url = `${API_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Verifique sua conexão ou disponibilidade do servidor.",
    );
  }

  let responseData: unknown = null;

  if (response.status !== 204) {
    const contentType = response.headers.get("content-type") ?? "";

    responseData = contentType.includes("application/json")
      ? await response.json().catch(() => null)
      : await response.text().catch(() => "");
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(responseData, response.status));
  }

  return responseData as T;
}
