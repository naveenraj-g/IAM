import { getOauth2GetClients } from "./src/modules/shared/auth/generated";

async function test() {
  const res = await getOauth2GetClients({
    throwOnError: true
  });
  console.log(res.data); // Should not have possibly undefined error
}
