import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

// KEEN-0060 : le service worker est servi par une ROUTE (et non par
// public/sw.js) afin d'injecter NEXT_PUBLIC_API_URL à l'exécution —
// dans tout déploiement où l'API n'est pas same-origin, le SW appelle
// l'API réelle au lieu d'un /api/v1 local 404. La ligne placeholder
// « self.__FEDPAWA_API_URL__ || '' » du script est remplacée par un
// littéral JSON de l'URL d'API.
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  let script: string;
  try {
    script = await readFile(
      path.join(process.cwd(), "public", "sw.js"),
      "utf8"
    );
  } catch {
    return new Response("// service worker indisponible", {
      status: 404,
      headers: { "Content-Type": "text/javascript; charset=utf-8" },
    });
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
  script = script.replace(
    "self.__FEDPAWA_API_URL__ || ''",
    JSON.stringify(apiUrl)
  );

  return new NextResponse(script, {
    status: 200,
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Service-Worker-Allowed": "/",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
