// Package main menjalankan API rekomendasi dosis pupuk untuk latihan pelatihan
// "From Copilot to Software Factory". Data disimpan di memori (hilang saat restart).
//
// PERINGATAN: angka dosis di aplikasi ini FIKTIF untuk latihan, bukan rekomendasi agronomi resmi.
package main

import (
	"log"
	"net/http"
	"os"
	"time"
)

func main() {
	initSentry() // no-op kecuali dibangun dengan: go run -tags sentry .
	defer flushSentry()

	addr := ":" + envOr("PORT", "8080")
	srv := &http.Server{
		Addr:              addr,
		Handler:           NewRouter(NewStore()),
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Printf("api-go berjalan di %s", addr)
	if err := srv.ListenAndServe(); err != nil {
		log.Fatal(err)
	}
}

func envOr(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
