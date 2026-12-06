import test from "node:test";
import assert from "node:assert/strict";
import { destination } from "../app/p/destination.ts";

const hosts = new Set(["www.ine.es"]);
const row = { target_url: "https://www.ine.es/jaxiT3/Tabla.htm?t=9125#datos",
  utm: { utm_source: "rrss", utm_campaign: "original", utm_medium: "social" } };
const resolve = (query="", ref="", data=row) => destination(data, "prueba", new Request("https://cifrasde.com/p/prueba"+query, { headers: { referer:ref } }), hosts);

test("conserva la tabla, el fragmento y la campaña", () => {
  assert.equal(resolve("?url=https://otro.es&utM_campaign=falsa").href,
    row.target_url.replace("#datos", "&utm_source=rrss&utm_medium=social&utm_campaign=original#datos"));
});
test("atribuye solo plataformas reconocidas y respeta el origen explícito", () => {
  for (const [query,ref,expected] of [["","https://l.facebook.com/","facebook"],["?utm_source=yt","https://instagram.com/","youtube"],["","https://falso-facebook.com/","rrss"],["?platform=tt","","tiktok"]])
    assert.equal(resolve(query,ref).searchParams.get("utm_source"),expected);
});
test("rechaza destinos ajenos, credenciales, otros puertos y protocolos", () => {
  for (const target_url of ["https://www.ine.es.example.org","https://user@www.ine.es","http://www.ine.es","https://www.ine.es:8080","javascript:alert(1)","/local"])
    assert.equal(resolve("","",{target_url}),null);
});
