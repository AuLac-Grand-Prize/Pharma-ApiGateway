import { SeedCredentialProvider } from "./credential.provider";

describe("SeedCredentialProvider", () => {
  const provider = new SeedCredentialProvider();

  it("verifies a correct seed credential and returns the role", async () => {
    const user = await provider.verify("ds.truong", "duoctruong@123");
    expect(user).toEqual({ username: "ds.truong", role: "DS_TRUONG" });
  });

  it("rejects an incorrect password", async () => {
    expect(await provider.verify("ds.truong", "wrong")).toBeNull();
  });

  it("rejects an unknown username", async () => {
    expect(await provider.verify("nobody", "duoctruong@123")).toBeNull();
  });
});
