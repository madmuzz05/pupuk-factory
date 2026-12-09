package main

import "sync"

// Rekomendasi adalah satu permintaan rekomendasi beserta hasil hitungnya.
type Rekomendasi struct {
	ID         int       `json:"id"`
	NamaPetani string    `json:"nama_petani"`
	Komoditas  string    `json:"komoditas"`
	LuasHa     float64   `json:"luas_ha"`
	Hara       HaraTanah `json:"hara_tanah"`
	Dosis      Dosis     `json:"dosis"`
	Karung     Karung    `json:"karung"`
}

// Store menyimpan data rekomendasi di memori (hilang saat restart).
type Store struct {
	mu   sync.Mutex
	data []Rekomendasi
}

func NewStore() *Store { return &Store{} }

func (s *Store) Add(r Rekomendasi) Rekomendasi {
	s.mu.Lock()
	defer s.mu.Unlock()
	r.ID = len(s.data) + 1
	s.data = append(s.data, r)
	return r
}

// Get mengambil satu rekomendasi berdasarkan ID. Bool kedua false jika tidak ada.
func (s *Store) Get(id int) (Rekomendasi, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if id < 1 || id > len(s.data) {
		return Rekomendasi{}, false
	}
	return s.data[id-1], true
}

func (s *Store) All() []Rekomendasi {
	s.mu.Lock()
	defer s.mu.Unlock()
	out := make([]Rekomendasi, len(s.data))
	copy(out, s.data)
	return out
}
