package main

import (
	"encoding/json"
	"net/http"
	"testing"
)

func TestRekomendasiTerbaruTanpaData(t *testing.T) {
	rec := kirim(t, NewRouter(NewStore()), http.MethodGet, "/rekomendasi/terbaru", "")
	if rec.Code != http.StatusNotFound {
		t.Fatalf("status = %d, ingin 404; body %s", rec.Code, rec.Body)
	}
	var e map[string]string
	if err := json.NewDecoder(rec.Body).Decode(&e); err != nil {
		t.Fatal(err)
	}
	if e["error"] != "Belum ada rekomendasi" {
		t.Errorf("error = %q, ingin %q", e["error"], "Belum ada rekomendasi")
	}
}

func TestRekomendasiTerbaru(t *testing.T) {
	h := NewRouter(NewStore())
	kirim(t, h, http.MethodPost, "/rekomendasi", `{"nama_petani":"Pak Tani","komoditas":"padi","luas_ha":1,"hara_tanah":{"n":"sedang","p":"sedang","k":"sedang"}}`)
	kirim(t, h, http.MethodPost, "/rekomendasi", `{"nama_petani":"Bu Sari","komoditas":"jagung","luas_ha":2,"hara_tanah":{"n":"sedang","p":"sedang","k":"sedang"}}`)

	rec := kirim(t, h, http.MethodGet, "/rekomendasi/terbaru", "")
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, ingin 200; body %s", rec.Code, rec.Body)
	}
	var r Rekomendasi
	if err := json.NewDecoder(rec.Body).Decode(&r); err != nil {
		t.Fatal(err)
	}
	if r.Komoditas != "jagung" {
		t.Errorf("komoditas = %q, ingin jagung (data terakhir)", r.Komoditas)
	}
}
