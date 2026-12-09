package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"strings"
)

// NewRouter menyusun semua endpoint.
func NewRouter(store *Store) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("POST /rekomendasi", func(w http.ResponseWriter, r *http.Request) {
		buatRekomendasi(store, w, r)
	})
	mux.HandleFunc("GET /rekomendasi", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, store.All())
	})
	// Rekomendasi terakhir yang dibuat (dipakai halaman beranda).
	mux.HandleFunc("GET /rekomendasi/terbaru", func(w http.ResponseWriter, r *http.Request) {
		semua := store.All()
		if len(semua) == 0 {
			writeError(w, http.StatusNotFound, "Belum ada rekomendasi")
			return
		}
		writeJSON(w, http.StatusOK, semua[len(semua)-1])
	})
	mux.HandleFunc("GET /rekomendasi/{id}", func(w http.ResponseWriter, r *http.Request) {
		id, err := strconv.Atoi(r.PathValue("id"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "id harus angka")
			return
		}
		rek, ok := store.Get(id)
		if !ok {
			writeError(w, http.StatusNotFound, "Rekomendasi tidak ditemukan")
			return
		}
		writeJSON(w, http.StatusOK, rek)
	})
	mux.HandleFunc("GET /ringkasan", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, hitungRingkasan(store.All()))
	})
	mux.HandleFunc("OPTIONS /", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	})
	return withCORS(withRecover(mux))
}

func buatRekomendasi(store *Store, w http.ResponseWriter, r *http.Request) {
	var in Rekomendasi
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		writeError(w, http.StatusBadRequest, "body harus JSON")
		return
	}
	if strings.TrimSpace(in.NamaPetani) == "" {
		writeError(w, http.StatusBadRequest, "Nama petani wajib diisi")
		return
	}
	if in.LuasHa <= 0 {
		writeError(w, http.StatusBadRequest, "Luas lahan harus lebih dari 0")
		return
	}

	dosis, err := hitungDosis(in.Komoditas, in.LuasHa, in.Hara)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	in.Dosis = dosis
	in.Karung = hitungKarung(dosis)
	writeJSON(w, http.StatusCreated, store.Add(in))
}

// Ringkasan semua rekomendasi yang sudah dibuat.
type Ringkasan struct {
	JumlahRekomendasi int     `json:"jumlah_rekomendasi"`
	TotalLuasHa       float64 `json:"total_luas_ha"`
	TotalUreaKg       int     `json:"total_urea_kg"`
	RataRataUreaKg    int     `json:"rata_rata_urea_kg"` // per rekomendasi, dibulatkan ke bawah
}

func hitungRingkasan(data []Rekomendasi) Ringkasan {
	hasil := Ringkasan{JumlahRekomendasi: len(data)}
	for _, d := range data {
		hasil.TotalLuasHa += d.LuasHa
		hasil.TotalUreaKg += d.Dosis.UreaKg
	}
	if hasil.JumlahRekomendasi > 0 {
		hasil.RataRataUreaKg = hasil.TotalUreaKg / hasil.JumlahRekomendasi
	}
	return hasil
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, pesan string) {
	writeJSON(w, status, map[string]string{"error": pesan})
}

// withRecover mengubah panic menjadi error 500 dan melaporkannya ke Sentry (jika aktif).
// Log hanya memuat pesan panic, bukan data request (cegah log injection, temuan gosec G706).
// Lokasi lengkap (file, fungsi, baris) ada di stack trace Sentry.
func withRecover(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if rec := recover(); rec != nil {
				err := fmt.Errorf("panic: %v", rec)
				log.Printf("panic ditangani: %v", err)
				captureError(err)
				writeError(w, http.StatusInternalServerError, "terjadi kesalahan di server")
			}
		}()
		next.ServeHTTP(w, r)
	})
}

// withCORS mengizinkan web-react (port berbeda) memanggil API saat latihan lokal.
func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		next.ServeHTTP(w, r)
	})
}
