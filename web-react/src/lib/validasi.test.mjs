import { test } from "node:test";
import assert from "node:assert/strict";
import { validasiForm } from "./validasi.mjs";

const sedang = { n: "sedang", p: "sedang", k: "sedang" };

test("form lengkap dianggap valid", () => {
  assert.equal(validasiForm({ nama_petani: "Pak Tani", komoditas: "padi", luas_ha: "1.5", hara_tanah: sedang }), null);
});

test("komoditas tidak dikenal ditolak", () => {
  assert.equal(
    validasiForm({ nama_petani: "Pak Tani", komoditas: "tebu", luas_ha: "1", hara_tanah: sedang }),
    "Komoditas harus padi, jagung, atau kedelai",
  );
});

test("luas lahan 0, negatif, atau kosong ditolak", () => {
  for (const luas_ha of ["0", "-2", "", "abc"]) {
    assert.equal(
      validasiForm({ nama_petani: "Pak Tani", komoditas: "padi", luas_ha, hara_tanah: sedang }),
      "Luas lahan harus lebih dari 0",
      `luas_ha = ${JSON.stringify(luas_ha)}`,
    );
  }
});

test("hara tanah belum dipilih ditolak", () => {
  assert.equal(
    validasiForm({ nama_petani: "Pak Tani", komoditas: "jagung", luas_ha: "1", hara_tanah: { n: "sedang", p: "", k: "sedang" } }),
    "Hara tanah N, P, dan K harus rendah, sedang, atau tinggi",
  );
});

test("nama petani kosong atau hanya spasi ditolak", () => {
  for (const nama_petani of ["", "   ", undefined]) {
    assert.equal(
      validasiForm({ nama_petani, komoditas: "padi", luas_ha: "1", hara_tanah: sedang }),
      "Nama petani wajib diisi",
      `nama_petani = ${JSON.stringify(nama_petani)}`,
    );
  }
});
