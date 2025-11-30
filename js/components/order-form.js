Vue.component('order-form', {
    template: '#tpl-order-form',
    props: {
        show: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            paketList: [],
            pengirimanList: [],
            
            formData: {
                nim: '',
                nama: '',
                ekspedisi: '',
                paket: '',
                tanggalKirim: ''
            },
            
            formErrors: {},
            selectedPaketDetail: null
        };
    },
    computed: {
        generatedDO() {
            const year = new Date().getFullYear();
            const sequence = this.getNextSequence();
            return `DO${year}-${String(sequence).padStart(4, '0')}`;
        },
        
        totalHarga() {
            if (!this.selectedPaketDetail) return 0;
            return this.selectedPaketDetail.harga;
        },
        
        formattedDate() {
            if (!this.formData.tanggalKirim) return '';
            const date = new Date(this.formData.tanggalKirim);
            const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                          'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
        }
    },
    filters: {
        currency(value) {
            return 'Rp ' + value.toLocaleString('id-ID');
        }
    },
    watch: {
        'formData.paket'(newVal) {
            if (newVal) {
                this.selectedPaketDetail = this.paketList.find(p => p.kode === newVal);
            } else {
                this.selectedPaketDetail = null;
            }
        }
    },
    methods: {
        loadData() {
            const data = ApiService.getData();
            if (data) {
                this.paketList = [...data.paket];
                this.pengirimanList = [...data.pengirimanList];
            }
        },
        
        getNextSequence() {
            const data = ApiService.getData();
            if (!data || !data.tracking || data.tracking.length === 0) {
                return 1;
            }
            
            const sequences = data.tracking.map(item => {
                const nomorDO = item.nomorDO;
                const match = nomorDO.match(/DO\d{4}-(\d+)/);
                return match ? parseInt(match[1]) : 0;
            });
            
            return Math.max(...sequences) + 1;
        },
        
        setCurrentDate() {
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            this.formData.tanggalKirim = `${year}-${month}-${day}`;
        },
        
        validateForm() {
            this.formErrors = {};
            
            if (!this.formData.nim || this.formData.nim.length < 9) {
                this.formErrors.nim = 'NIM harus 9 digit atau lebih';
            }
            
            if (!this.formData.nama || this.formData.nama.length < 3) {
                this.formErrors.nama = 'Nama minimal 3 karakter';
            }
            
            if (!this.formData.ekspedisi) {
                this.formErrors.ekspedisi = 'Ekspedisi harus dipilih';
            }
            
            if (!this.formData.paket) {
                this.formErrors.paket = 'Paket harus dipilih';
            }
            
            if (!this.formData.tanggalKirim) {
                this.formErrors.tanggalKirim = 'Tanggal kirim harus diisi';
            }
            
            return Object.keys(this.formErrors).length === 0;
        },
        
        handleSubmit() {
            if (!this.validateForm()) return;
            
            const doData = {
                nomorDO: this.generatedDO,
                nim: this.formData.nim,
                nama: this.formData.nama,
                ekspedisi: this.formData.ekspedisi,
                paket: this.formData.paket,
                paketNama: this.selectedPaketDetail.nama,
                tanggalKirim: this.formData.tanggalKirim,
                tanggalKirimFormatted: this.formattedDate,
                total: this.totalHarga,
                status: 'Pending',
                perjalanan: []
            };
            
            this.$emit('submit', doData);
            this.resetForm();
        },
        
        resetForm() {
            this.formData = {
                nim: '',
                nama: '',
                ekspedisi: '',
                paket: '',
                tanggalKirim: ''
            };
            this.formErrors = {};
            this.selectedPaketDetail = null;
        },
        
        close() {
            this.resetForm();
            this.$emit('close');
        }
    },
    mounted() {
        this.loadData();
        this.setCurrentDate();
    }
});
