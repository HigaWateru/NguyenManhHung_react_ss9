"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class Customer {
    constructor(name, email, shAdd) {
        this.id = Customer.auto_id++;
        this.name = name;
        this.email = email;
        this.shippingAddress = shAdd;
    }
    getDetails() {
        return `ID: #${this.id} | Tên khách hàng: ${this.name} | Email: ${this.email} | Địa chỉ: ${this.shippingAddress}`;
    }
}
Customer.auto_id = 1;
class Product {
    constructor(name, price, stock) {
        this.id = Product.auto_id++;
        this.name = name;
        this.price = price;
        this.stock = stock;
    }
    sell(quantity) {
        this.stock -= quantity;
        console.log("Bán thành công");
    }
    restock(quantity) {
        this.stock += quantity;
        console.log("Nhập hàng thành công");
    }
}
Product.auto_id = 1;
class ElectronicsProduct extends Product {
    constructor(name, price, stock, warranty) {
        super(name, price, stock);
        this.warrantyPeriod = warranty;
    }
    getProductInfo() {
        return `Tên sản phẩm: ${this.name} | Giá bán: ${this.price} VND | Số lượng: ${this.stock} | Bảo hành: ${this.warrantyPeriod} tháng`;
    }
    getShippingCost(distance) {
        return 50000;
    }
    getCategory() {
        return `Electronic`;
    }
}
class ClothingProduct extends Product {
    constructor(name, price, stock, size, color) {
        super(name, price, stock);
        this.size = size;
        this.color = color;
    }
    getProductInfo() {
        return `Tên sản phẩm: ${this.name} | Giá bán: ${this.price} VND | Số lượng: ${this.stock} | Kích cỡ: ${this.size} | Màu sắc: ${this.color}`;
    }
    getShippingCost(distance) {
        return 25000;
    }
    getCategory() {
        return `Clothing`;
    }
}
class Order {
    constructor(customer, products) {
        this.id = Order.auto_id++;
        this.customer = customer;
        this.products = products;
        this.totalAmount = products.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    }
    getDetails() {
        return [`Đơn hang cua ${this.customer.name}`,
            `${this.products.map(item => `- ${item.product.getProductInfo()} | So luong: ${item.quantity} | Đon gia: ${item.product.price} | Thành tiền ${item.product.price * item.quantity}`).join('\n')}`
        ].join("\n");
    }
}
Order.auto_id = 1;
class Store {
    constructor() {
        this.products = [];
        this.customers = [];
        this.orders = [];
    }
    addProduct(product) {
        this.products.push(product);
    }
    getAllProduct() {
        return this.products;
    }
    addCustomer(name, email, address) {
        this.customers.push(new Customer(name, email, address));
    }
    findEntity(arr, id) {
        return arr.find((entity) => entity.id == id);
    }
    createOrder(customerID, productQuantities) {
        const foundCtm = this.findEntity(this.customers, customerID);
        if (!foundCtm) {
            console.log("Khong tim thay khach hang");
            return null;
        }
        const orderItems = [];
        productQuantities.forEach(prqtt => {
            const foundPrd = this.findEntity(this.products, prqtt.productID);
            if (!foundPrd) {
                console.log(`San pham #${prqtt.productID} khong ton tai`);
                return null;
            }
            try {
                foundPrd.sell(prqtt.quantity);
            }
            catch (err) {
                console.log(`Order san pham ${foundPrd.name} bi loi`);
                orderItems.forEach(item => item.product.restock(item.quantity));
                return null;
            }
            orderItems.push({ product: foundPrd, quantity: prqtt.quantity });
        });
        const newOrder = new Order(foundCtm, orderItems);
        this.orders.push(newOrder);
        console.log(`Tao don hang thanh cong cho ${foundCtm.name} | Tong: ${newOrder.totalAmount}`);
        return newOrder;
    }
    cancelOrder(orderID) {
        const foundOrderIndex = this.orders.findIndex(index => index.id == orderID);
        if (foundOrderIndex == -1) {
            console.log("Khong tim thay đon hang");
            return;
        }
        this.orders[foundOrderIndex].products.forEach(item => item.product.restock(item.quantity));
        this.orders.splice(foundOrderIndex, 1);
        console.log(`Đa huy đon #${orderID} va hoan kho`);
    }
    listProducts() {
        const remainingQuantity = this.products.filter(product => product.stock > 0);
        if (remainingQuantity.length == 0)
            console.log("Khong con hang trong kho");
        else
            remainingQuantity.forEach(product => console.log(`ID: ${product.id} | Tên: ${product.getProductInfo()} | ${product.getCategory()} | Giá bán: ${product.price} | Số lượng: ${product.stock}`));
    }
    listCustomerOrder(customerID) {
        const orders = this.orders.filter(order => order.customer.id == customerID);
        if (orders.length == 0)
            console.log("Chua co đon hang");
        orders.forEach(order => console.log(order.getDetails()));
    }
    countProductByCategory() {
    }
    updateProductStok(productID, newStock) {
        const productIndex = this.products.findIndex(product => product.id == productID);
        if (productIndex == -1)
            console.log("Khong tim thay san pham");
        this.products[productIndex].stock = newStock;
        console.log("Da cap nhat ton kho");
    }
    showProductDetails(productID) {
        const foundPrd = this.products.find(product => product.id == productID);
        if (!foundPrd)
            console.log("Khong tim thay san pham");
        console.log(`Ten san pham: ${foundPrd === null || foundPrd === void 0 ? void 0 : foundPrd.getProductInfo()} | ${foundPrd === null || foundPrd === void 0 ? void 0 : foundPrd.getCategory()} | Gia: ${foundPrd === null || foundPrd === void 0 ? void 0 : foundPrd.price} | Số lượng: ${foundPrd === null || foundPrd === void 0 ? void 0 : foundPrd.stock}`);
    }
}
const readline = require("readline-sync");
class App {
    constructor() {
        this.store = new Store();
    }
    Menu() {
        console.log("_______________He thong quan ly đon hang________________");
        console.log("1. Them khach hang moi");
        console.log("2. Them san pham moi");
        console.log("3. Tao don hang moi");
        console.log("4. Huy don hang");
        console.log("5. Hien thi danh sach san pham con hang trong kho");
        console.log("6. Hien thi danh sach đon hang cua khach hang");
        console.log("7. Tinh va hien thi tong doanh thu cua hang");
        console.log("8. Thong ke san pham theo danh mục");
        console.log("9. Cap nhat ton kho cua san pham");
        console.log("10. Tim kiem va hien thi thong tin bang ID");
        console.log("11. Xem thong tin chi tiet");
        console.log("12. Thoat chuong trinh");
    }
    run() {
        var _a, _b;
        let choice;
        do {
            this.Menu();
            choice = parseInt(readline.question("Lua chon: "));
            switch (choice) {
                case 1:
                    let name = readline.question("Nhap ten khach hang: ");
                    let email = readline.question("Nhap email: ");
                    let address = readline.question("Nhap dia chi: ");
                    this.store.addCustomer(name, email, address);
                    console.log("Them khach hang thanh cong");
                    break;
                case 2:
                    let type = readline.question("Chon loai san pham: 1. Do dien tu | 2. Quan ao: ");
                    let productName = readline.question("Nhap ten san pham: ");
                    let price = parseInt(readline.question("Nhap gia ban: "));
                    let stock = parseInt(readline.question("Nhap so luong: "));
                    if (type === "1") {
                        let warranty = parseInt(readline.question("Nhap thoi gian bao hanh: "));
                        this.store.addProduct(new ElectronicsProduct(productName, price, stock, warranty));
                    }
                    else {
                        let size = readline.question("Nhap kich co: ");
                        let color = readline.question("Nhap mau sac: ");
                        this.store.addProduct(new ClothingProduct(productName, price, stock, size, color));
                    }
                    console.log("Them san pham thanh cong");
                    break;
                case 3:
                    let customerID = parseInt(readline.question("Nhap ID khach hang: "));
                    let numProduct = parseInt(readline.question("Nhap so luong san pham muon mua: "));
                    let orderItems = [];
                    for (let i = 0; i < numProduct; i++) {
                        let productID = parseInt(readline.question(`Nhap ID san pham muon mua thu ${i + 1}: `));
                        let quantity = parseInt(readline.question("Nhap so luong muon mua: "));
                        orderItems.push({ productID: productID, quantity: quantity });
                    }
                    this.store.createOrder(customerID, orderItems);
                    break;
                case 4:
                    let orderID = parseInt(readline.question("Nhap ID don hang muon huy: "));
                    this.store.cancelOrder(orderID);
                    break;
                case 5:
                    this.store.listProducts();
                    break;
                case 6:
                    customerID = parseInt(readline.question("Nhap ID khach hang: "));
                    this.store.listCustomerOrder(customerID);
                    break;
                case 7:
                    console.log(`Tong doanh thu: ${this.store.orders.reduce((sum, order) => sum + order.totalAmount, 0)} VND`);
                    break;
                case 8:
                    console.log("Thong ke san pham theo danh muc: ");
                    const categories = this.store.getAllProduct().reduce((acc, product) => {
                        if (product instanceof ElectronicsProduct)
                            acc.countElectronic += product.stock;
                        else if (product instanceof ClothingProduct)
                            acc.countClose += product.stock;
                        return acc;
                    }, { countElectronic: 0, countClose: 0 });
                    console.log(`Do dien tu: ${categories.countElectronic}`);
                    console.log(`Quan ao: ${categories.countClose}`);
                    break;
                case 9:
                    let productID = parseInt(readline.question("Nhap ID san pham: "));
                    let newStock = parseInt(readline.question("Nhap so luong hang ton kho moi: "));
                    this.store.updateProductStok(productID, newStock);
                    console.log("Cap nhat ton kho thanh cong");
                    break;
                case 10:
                    const serchType = readline.question("Tim kiem: (1. Khach hang | 2. San pham)");
                    let id = parseInt(readline.question("Nhap ID tim kiem: "));
                    if (serchType == "1")
                        console.log(((_a = this.store.findEntity(this.store.customers, id)) === null || _a === void 0 ? void 0 : _a.getDetails()) || "Khong tim thay khach hang");
                    else
                        console.log(((_b = this.store.findEntity(this.store.products, id)) === null || _b === void 0 ? void 0 : _b.getProductInfo()) || "Khong tim thay san pham");
                    break;
                case 11:
                    productID = parseInt(readline.question("Nhap ID san pham"));
                    this.store.showProductDetails(productID);
                    break;
                case 12:
                    console.log("Thoat chuong trinh");
                    break;
                default: console.log("Vui long chon lai");
            }
        } while (choice != 12);
    }
}
new App().run();
