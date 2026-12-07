//go:build sentry

package main

// Versi dengan Sentry. Aktifkan dengan:
//   go get github.com/getsentry/sentry-go
//   SENTRY_DSN=https://...  go run -tags sentry .

import (
	"log"
	"os"
	"time"

	"github.com/getsentry/sentry-go"
)

func initSentry() {
	err := sentry.Init(sentry.ClientOptions{
		Dsn:         os.Getenv("SENTRY_DSN"),
		Environment: envOr("SENTRY_ENVIRONMENT", "training"), // jangan campur dengan production
		Release:     envOr("SENTRY_RELEASE", "dev"),
	})
	if err != nil {
		log.Printf("sentry gagal diinisialisasi: %v", err)
	}
}

func flushSentry() { sentry.Flush(2 * time.Second) }

func captureError(err error) { sentry.CaptureException(err) }
