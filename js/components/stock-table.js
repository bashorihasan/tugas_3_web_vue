Vue.component('ba-stock-table', {
    template: '#tpl-stock',
    data() {
        return {
            stokList: [],
            upbjjList: [],
            kategoriList: [],
            
            filterUpbjj: '',
            filterKategori: '',
            showReorderOnly: false,
            
            sortBy: 'kode',
            sortOrder: 'asc',
            
            showAddForm: false,
            showEditForm: false,
            editingItem: null,
            
            formData: {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: 0,
                qty: 0,
                safety: 10,
                catatanHTML: ''
            },
            
            formErrors: {},
            
            showDeleteModal: false,
            itemToDelete: null,
            
            hoveredItem: null
        };
    },
    computed: {
        availableKategori() {
            if (!this.filterUpbjj) {
                return this.kategoriList;
            }
            const kategorisInUpbjj = new Set(
                this.stokList
                    .filter(item => item.upbjj === this.filterUpbjj)
                    .map(item => item.kategori)
            );
            return this.kategoriList.filter(kat => kategorisInUpbjj.has(kat));
        },
        
        filteredAndSortedStok() {
            let result = [...this.stokList];
            
            if (this.filterUpbjj) {
                result = result.filter(item => item.upbjj === this.filterUpbjj);
            }
            
            if (this.filterKategori) {
                result = result.filter(item => item.kategori === this.filterKategori);
            }
            
            if (this.showReorderOnly) {
                result = result.filter(item => item.qty < item.safety || item.qty === 0);
            }
            
            result.sort((a, b) => {
                let valA = a[this.sortBy];
                let valB = b[this.sortBy];
                
                if (typeof valA === 'string') {
                    valA = valA.toLowerCase();
                    valB = valB.toLowerCase();
                }
                
                if (this.sortOrder === 'asc') {
                    return valA > valB ? 1 : -1;
                } else {
                    return valA < valB ? 1 : -1;
                }
            });
            
            return result;
        },
        
        totalStok() {
            return this.filteredAndSortedStok.reduce((sum, item) => sum + item.qty, 0);
        }
    },
    filters: {
        currency(value) {
            return 'Rp ' + value.toLocaleString('id-ID');
        },
        quantity(value) {
            return value + ' buah';
        }
    },
    watch: {
        filterUpbjj(newVal) {
            if (newVal && this.filterKategori) {
                if (!this.availableKategori.includes(this.filterKategori)) {
                    this.filterKategori = '';
                }
            }
        },
        
        stokList: {
            handler(newList) {
                const kritisItems = newList.filter(item => item.qty === 0 || item.qty < item.safety);
                if (kritisItems.length > 0) {
                    console.log('Peringatan: Ada', kritisItems.length, 'item yang perlu reorder');
                }
            },
            deep: true
        }
    },
    methods: {
        loadData() {
            const data = ApiService.getData();
            if (data) {
                this.stokList = [...data.stok];
                this.upbjjList = [...data.upbjjList];
                this.kategoriList = [...data.kategoriList];
            }
        },
        
        resetFilters() {
            this.filterUpbjj = '';
            this.filterKategori = '';
            this.showReorderOnly = false;
        },
        
        setSortBy(field) {
            if (this.sortBy === field) {
                this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
            } else {
                this.sortBy = field;
                this.sortOrder = 'asc';
            }
        },
        
        getSortIcon(field) {
            if (this.sortBy !== field) return '';
            return this.sortOrder === 'asc' ? '▲' : '▼';
        },
        
        openAddForm() {
            this.resetForm();
            this.showAddForm = true;
        },
        
        openEditForm(item) {
            this.formData = { ...item };
            this.editingItem = item;
            this.showEditForm = true;
        },
        
        resetForm() {
            this.formData = {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: 0,
                qty: 0,
                safety: 10,
                catatanHTML: ''
            };
            this.formErrors = {};
        },
        
        validateForm() {
            this.formErrors = {};
            
            if (!this.formData.kode || this.formData.kode.length < 4) {
                this.formErrors.kode = 'Kode minimal 4 karakter';
            }
            
            if (!this.formData.judul || this.formData.judul.length < 3) {
                this.formErrors.judul = 'Judul minimal 3 karakter';
            }
            
            if (!this.formData.kategori) {
                this.formErrors.kategori = 'Kategori harus dipilih';
            }
            
            if (!this.formData.upbjj) {
                this.formErrors.upbjj = 'UPBJJ harus dipilih';
            }
            
            if (!this.formData.lokasiRak) {
                this.formErrors.lokasiRak = 'Lokasi rak harus diisi';
            }
            
            if (this.formData.harga <= 0) {
                this.formErrors.harga = 'Harga harus lebih dari 0';
            }
            
            if (this.formData.qty < 0) {
                this.formErrors.qty = 'Qty tidak boleh negatif';
            }
            
            if (this.formData.safety < 0) {
                this.formErrors.safety = 'Safety stock tidak boleh negatif';
            }
            
            return Object.keys(this.formErrors).length === 0;
        },
        
        handleAddSubmit() {
            if (!this.validateForm()) return;
            
            if (this.stokList.find(item => item.kode === this.formData.kode)) {
                this.formErrors.kode = 'Kode sudah digunakan';
                return;
            }
            
            this.stokList.push({ ...this.formData });
            this.showAddForm = false;
            this.resetForm();
        },
        
        handleEditSubmit() {
            if (!this.validateForm()) return;
            
            const index = this.stokList.indexOf(this.editingItem);
            if (index !== -1) {
                this.$set(this.stokList, index, { ...this.formData });
            }
            
            this.showEditForm = false;
            this.editingItem = null;
            this.resetForm();
        },
        
        confirmDelete(item) {
            this.itemToDelete = item;
            this.showDeleteModal = true;
        },
        
        handleDelete() {
            const index = this.stokList.indexOf(this.itemToDelete);
            if (index !== -1) {
                this.stokList.splice(index, 1);
            }
            this.showDeleteModal = false;
            this.itemToDelete = null;
        },
        
        cancelForm() {
            this.showAddForm = false;
            this.showEditForm = false;
            this.editingItem = null;
            this.resetForm();
        }
    },
    mounted() {
        this.loadData();
    }
});
