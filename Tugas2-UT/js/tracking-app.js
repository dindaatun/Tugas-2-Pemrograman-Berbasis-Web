// js/tracking-app.js
console.log('tracking-app.js — starting');

new Vue({
  el: '#app',
  data: {
    tracking: Object.assign({}, window.dataTracking || {}),
    paket: window.paket || [],
    pengirimanList: window.pengirimanList || [],

    searchDO: '',
    found: false,
    foundKey: '',
    foundData: null,

    newDO: { nim:'', nama:'', ekspedisi:'', paket:'', tanggalKirim:'' },
    message: '',
    nextDOVal: ''
  },
  computed: {
    nextDOComputed(){
      const keys = Object.keys(this.tracking || {});
      const year = new Date().getFullYear();
      const prefix = 'DO' + year + '-';
      const seqs = keys.filter(k => k.startsWith(prefix)).map(k => parseInt(k.slice(prefix.length))).filter(n=>!isNaN(n));
      const next = seqs.length ? Math.max(...seqs)+1 : 1;
      return 'DO' + year + '-' + String(next).padStart(4,'0');
    }
  },
  methods: {
    findDO(){
      const key = (this.searchDO||'').trim();
      if (!key){ this.message = 'Masukkan nomor DO.'; return; }
      if (this.tracking[key]){
        this.found = true;
        this.foundKey = key;
        this.foundData = this.tracking[key];
        this.message = '';
      } else {
        this.found = false;
        this.foundKey = '';
        this.foundData = null;
        this.message = 'DO tidak ditemukan.';
      }
    },
    clearSearch(){ this.searchDO=''; this.found=false; this.foundKey=''; this.foundData=null; this.message=''; },

    selectedPaket(){ return (this.paket || []).find(p => p.kode === this.newDO.paket) || null; },
    onPaketChange(){ const sel=this.selectedPaket(); if (sel) this.$set(this.newDO,'total',sel.harga); else this.$set(this.newDO,'total',0); },

    addDO(){
      const errs=[];
      if (!this.newDO.nim) errs.push('NIM harus diisi.');
      if (!this.newDO.nama) errs.push('Nama harus diisi.');
      if (!this.newDO.ekspedisi) errs.push('Ekspedisi harus dipilih.');
      if (!this.newDO.paket) errs.push('Paket harus dipilih.');
      if (errs.length){ this.message = errs.join(' '); return; }

      const kode = this.nextDOComputed;
      const paketDipilih = this.selectedPaket();
      const entry = {
        nim: this.newDO.nim,
        nama: this.newDO.nama,
        status: 'Proses',
        ekspedisi: this.newDO.ekspedisi,
        tanggalKirim: this.newDO.tanggalKirim || new Date().toISOString().slice(0,10),
        paket: this.newDO.paket,
        total: paketDipilih ? paketDipilih.harga : (this.newDO.total || 0),
        perjalanan: [
          { waktu: new Date().toISOString().replace('T',' ').substr(0,16), keterangan: 'DO dibuat' }
        ]
      };
      // reactive set
      this.$set(this.tracking, kode, entry);
      this.message = 'DO berhasil ditambahkan: ' + kode;
      this.resetForm();
      // update nextDOVal
      this.nextDOVal = this.nextDOComputed;
      console.log('DO added', kode);
    },

    resetForm(){
      this.newDO = { nim:'', nama:'', ekspedisi:'', paket:'', tanggalKirim:'' };
    }
  },
  watch: {
    tracking: {
      handler(nv){ this.nextDOVal = this.nextDOComputed; },
      deep: true
    }
  },
  mounted(){
    this.nextDOVal = this.nextDOComputed;
    console.log('tracking-app mounted; DO count=', Object.keys(this.tracking || {}).length);
  }
});