// js/stok-app.js
console.log('stok-app.js — (fixed) starting');

new Vue({
  el: '#app',
  data: {
    stok: (window.dataStok || window.stok || []).map(i => Object.assign({}, i)),
    upbjjList: window.upbjjList || window.upbjjList || ["Jakarta","Surabaya","Makassar","Padang","Denpasar"],
    kategoriList: window.kategoriList || ["MK Wajib","MK Pilihan","Praktikum","Problem-Based"],

    // UI state
    filter: { upbjj: '', kategori: '', showNeedReorder: false },
    sortBy: 'judul',
    sortDirAsc: true,
    editing: false,
    form: { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:0, qty:0, safety:0, catatanHTML:'' },
    formErrors: []
  },

  computed: {
    // computedStock bereaksi otomatis bila stok/filter/sort berubah
    computedStock() {
      let list = this.stok.slice();

      // filter upbjj
      if (this.filter.upbjj) {
        list = list.filter(i => i.upbjj === this.filter.upbjj);
      }

      // filter kategori
      if (this.filter.kategori) {
        list = list.filter(i => i.kategori === this.filter.kategori);
      }

      // filter menipis / kosong
      if (this.filter.showNeedReorder) {
        list = list.filter(i => {
          if (typeof i.qty === 'number' && typeof i.safety === 'number') {
            return i.qty < i.safety || i.qty === 0;
          }
          return i.qty === 0;
        });
      }

      // sort
      const key = this.sortBy || 'judul';
      list.sort((a,b) => {
        let A = a[key] === undefined ? '' : a[key];
        let B = b[key] === undefined ? '' : b[key];
        if (typeof A === 'string') A = A.toLowerCase();
        if (typeof B === 'string') B = B.toLowerCase();
        if (A < B) return this.sortDirAsc ? -1 : 1;
        if (A > B) return this.sortDirAsc ? 1 : -1;
        return 0;
      });

      return list;
    }
  },

  methods: {
    // method yang dipanggil dari template
    filteredKategoriOptions() {
      // jika user memilih upbjj, tampilkan kategori yang ada di stok untuk upbjj tersebut
      if (!this.filter.upbjj) {
        return this.kategoriList.slice();
      }
      const set = new Set(this.stok.filter(s => s.upbjj === this.filter.upbjj).map(s => s.kategori).filter(Boolean));
      return set.size ? Array.from(set) : this.kategoriList.slice();
    },

    toggleSortDir() { this.sortDirAsc = !this.sortDirAsc; /* computedStock otomatis berubah */ },

    statusText(item){
      if (!item) return '';
      if (item.qty === 0) return 'Kosong';
      if (typeof item.safety === 'number' && item.qty < item.safety) return 'Menipis';
      return 'Aman';
    },

    statusClass(item){
      if (!item) return '';
      if (item.qty === 0) return 'status-kosong';
      if (typeof item.safety === 'number' && item.qty < item.safety) return 'status-warning';
      return 'status-aman';
    },

    openEdit(item){
      this.editing = true;
      this.form = Object.assign({}, item);
      setTimeout(()=> window.scrollTo({ top: document.body.scrollHeight, behavior:'smooth' }), 100);
    },

    resetForm(){
      this.editing = false;
      this.form = { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:0, qty:0, safety:0, catatanHTML:'' };
      this.formErrors = [];
    },

    validateForm(){
      const errors = [];
      if (!this.form.kode || !this.form.kode.toString().trim()) errors.push('Kode harus diisi.');
      if (!this.form.judul || !this.form.judul.toString().trim()) errors.push('Judul harus diisi.');
      if (!this.form.kategori) errors.push('Kategori harus dipilih.');
      if (!this.form.upbjj) errors.push('UPBJJ harus dipilih.');
      if (typeof this.form.qty !== 'number' || this.form.qty < 0) errors.push('Qty harus >= 0.');
      if (typeof this.form.safety !== 'number' || this.form.safety < 0) errors.push('Safety harus >= 0.');
      this.formErrors = errors;
      return errors.length === 0;
    },

    saveItem(){
      if (!this.validateForm()) return;

      if (this.editing){
        const idx = this.stok.findIndex(s => s.kode === this.form.kode);
        if (idx !== -1){
          this.$set(this.stok, idx, Object.assign({}, this.form));
          console.log('stok updated:', this.form.kode);
        } else {
          this.stok.push(Object.assign({}, this.form));
          console.log('stok fallback pushed:', this.form.kode);
        }
      } else {
        if (this.stok.some(s => s.kode === this.form.kode)){
          this.formErrors.push('Kode sudah ada. Gunakan kode unik.');
          return;
        }
        this.stok.push(Object.assign({}, this.form));
        console.log('stok added:', this.form.kode);
      }

      this.resetForm();
    },

    resetFilters(){
      this.filter.upbjj = '';
      this.filter.kategori = '';
      this.filter.showNeedReorder = false;
      // computedStock akan berubah otomatis
      console.log('filters reset');
    }
  },

  watch: {
    'filter.upbjj'(nv,ov) {
      console.log('filter.upbjj', ov, '->', nv);
      this.filter.kategori = '';
    }
  },

  mounted(){
    console.log('stok-app mounted, stok length =', this.stok.length);
  }
});