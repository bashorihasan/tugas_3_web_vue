const ApiService = {
    data: null,
    
    async loadData() {
        if (this.data) {
            return this.data;
        }
        
        try {
            const dataElement = document.getElementById('data-bahan-ajar');
            if (dataElement) {
                this.data = JSON.parse(dataElement.textContent);
                return this.data;
            }
            
            const response = await fetch('./data/dataBahanAjar.json');
            this.data = await response.json();
            return this.data;
        } catch (error) {
            console.error('Error loading data:', error);
            return null;
        }
    },
    
    getData() {
        return this.data;
    },
    
    getUpbjjList() {
        return this.data ? this.data.upbjjList : [];
    },
    
    getKategoriList() {
        return this.data ? this.data.kategoriList : [];
    },
    
    getPengirimanList() {
        return this.data ? this.data.pengirimanList : [];
    },
    
    getPaketList() {
        return this.data ? this.data.paket : [];
    },
    
    getStokList() {
        return this.data ? this.data.stok : [];
    },
    
    getTrackingList() {
        return this.data ? this.data.tracking : [];
    }
};
