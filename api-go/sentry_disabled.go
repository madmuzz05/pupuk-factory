//go:build !sentry

package main

// Versi tanpa Sentry (default). Tidak butuh dependency apa pun.
// Untuk mengaktifkan Sentry: lihat sentry_enabled.go.

func initSentry() {}

func flushSentry() {}

func captureError(err error) {}
