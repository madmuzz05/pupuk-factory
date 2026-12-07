package main

import (
	"errors"
	"math"
	"strings"
)

// HaraTanah adalah hasil uji tanah per unsur: "rendah", "sedang", atau "tinggi".
type HaraTanah struct {
	N string `json:"n"`
	P string `json:"p"`
	K string `json:"k"`
}

// Dosis pupuk dalam kilogram.
type Dosis struct {
	UreaKg int `json:"urea_kg"`
	SP36Kg int `json:"sp36_kg"`
	KClKg  int `json:"kcl_kg"`
}

// Karung adalah jumlah karung 50 kg per jenis pupuk (dibulatkan ke atas).
type Karung struct {
	Urea int `json:"urea"`
	SP36 int `json:"sp36"`
	KCl  int `json:"kcl"`
}

// dosisDasarPerHa: kebutuhan pupuk per hektare saat hara tanah "sedang". Angka FIKTIF untuk latihan.
var dosisDasarPerHa = map[string]Dosis{
	"padi":    {UreaKg: 250, SP36Kg: 100, KClKg: 75},
	"jagung":  {UreaKg: 300, SP36Kg: 150, KClKg: 100},
	"kedelai": {UreaKg: 50, SP36Kg: 100, KClKg: 75},
}

// faktorHara: hara rendah butuh pupuk lebih banyak, hara tinggi lebih sedikit.
var faktorHara = map[string]float64{
	"rendah": 1.25,
	"sedang": 1.0,
	"tinggi": 0.75,
}

// IsiKarungKg adalah berat satu karung pupuk.
const IsiKarungKg = 50

// hitungDosis menghitung kebutuhan pupuk (kg) untuk satu lahan.
// dosis = dosis dasar per ha × faktor hara × luas, dibulatkan ke kg terdekat.
func hitungDosis(komoditas string, luasHa float64, hara HaraTanah) (Dosis, error) {
	dasar, ok := dosisDasarPerHa[strings.ToLower(strings.TrimSpace(komoditas))]
	if !ok {
		return Dosis{}, errors.New("Komoditas harus padi, jagung, atau kedelai")
	}
	fN, okN := faktorHara[hara.N]
	fP, okP := faktorHara[hara.P]
	fK, okK := faktorHara[hara.K]
	if !okN || !okP || !okK {
		return Dosis{}, errors.New("Hara tanah N, P, dan K harus rendah, sedang, atau tinggi")
	}
	return Dosis{
		UreaKg: bulat(float64(dasar.UreaKg) * fN * luasHa),
		SP36Kg: bulat(float64(dasar.SP36Kg) * fP * luasHa),
		KClKg:  bulat(float64(dasar.KClKg) * fK * luasHa),
	}, nil
}

func bulat(x float64) int { return int(math.Round(x)) }

// hitungKarung mengubah dosis (kg) menjadi jumlah karung per jenis pupuk.
func hitungKarung(d Dosis) Karung {
	return Karung{
		Urea: jumlahKarung(d.UreaKg),
		SP36: jumlahKarung(d.SP36Kg),
		KCl:  jumlahKarung(d.KClKg),
	}
}

// jumlahKarung membulatkan ke atas: 120 kg → 3 karung.
func jumlahKarung(kg int) int {
	return (kg + IsiKarungKg - 1) / IsiKarungKg
}
