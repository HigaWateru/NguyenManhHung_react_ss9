class Customer {
    static auto_id: number = 1
    readonly id: number
    name: string
    email: string
    shippingAddress: string
    constructor(name: string, email: string, shAdd: string) {
        this.id = Customer.auto_id ++
        this.name = name
        this.email = email
        this.shippingAddress = shAdd
    }
    getDetails(): string {
        return `ID: #${this.id} | Tên khách hàng: ${this.name} | Email: ${this.email} | Địa chỉ: ${this.shippingAddress}`
    }
}
abstract class Product {
    static auto_id: number = 1
    readonly id: number
    name: string
    price: number
    stock: number
    constructor(name: string, price: number, stock: number) {
        this.id = Product.auto_id ++
        this.name = name
        this.price = price
        this.stock = stock
    }
    sell(quantity: number): void {
        this.stock -= quantity
        console.log("Bán thành công")
    }
    restock(quantity: number): void {
        this.stock += quantity
        console.log("Nhập hàng thành công")
    }
    abstract getProductInfo(): string 
    abstract getShippingCost(distance: number): number
    abstract getCategory(): string
}
class ElectronicsProduct extends Product {
    warrantyPeriod: number
    constructor(name: string, price: number, stock: number, warranty: number){
        super(name, price, stock)
        this.warrantyPeriod = warranty
    }
    getProductInfo(): string {
        return `Tên sản phẩm: ${this.name} | Giá bán: ${this.price} VND | Số lượng: ${this.stock} | Bảo hành: ${this.warrantyPeriod} tháng`
    }
    getShippingCost(distance: number): number {
        return 50000
    }
    getCategory(): string {
        return `Electronic`
    }
}
class ClothingProduct extends Product {
    size: string
    color: string
    constructor(name: string, price: number, stock: number, size: string, color: string) {
        super(name, price, stock)
        this.size = size
        this.color = color
    }
    getProductInfo(): string {
        return `Tên sản phẩm: ${this.name} | Giá bán: ${this.price} VND | Số lượng: ${this.stock} | Kích cỡ: ${this.size} | Màu sắc: ${this.color}`
    }
    getShippingCost(distance: number): number {
        return 25000
    }
    getCategory(): string {
        return `Clothing`
    }
}
class Order {
    static auto_id: number = 1
    readonly id: number
    customer: Customer
    products: {
        product: Product
        quantity: number
    }[]
    totalAmount: number
    constructor(customer: Customer, products: {product: Product, quantity: number}[]) {
        this.id = Order.auto_id ++
        this.customer = customer
        this.products = products
        this.totalAmount = products.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    }
    getDetails(): string {
        return [`Đơn hàng của ${this.customer.name}`,
                `${this.products.map(item => `- ${item.product.getProductInfo()} | Số lượng: ${item.quantity} | Đơn giá: ${item.product.price} | Thành tiền ${item.product.price * item.quantity}`).join('\n')}`
        ].join("\n")
    }
}
class Store {
    products: Product[] = []
    customers: Customer[] = []
    orders: Order[] = []
    addProduct(product: Product): void {
        this.products.push(product)
    }
    getAllProduct(): Product[] {
        return this.products
    }
    addCustomer(name: string, email: string, address: string){
        this.customers.push(new Customer(name, email, address))
    }
    findEntity <type extends {id: number}> (arr: type[], id: number): type | undefined {
        return arr.find((entity) => entity.id == id)
    }
    createOrder(customerID: number, productQuantities: {productID: number, quantity: number}[]): Order | null {
        const foundCtm = this.findEntity(this.customers, customerID)
        if(!foundCtm) {
            console.log("Không tìm thấy khách hàng")
            return null
        }
        const orderItems: {product: Product, quantity: number}[] = []
        productQuantities.forEach(prqtt => {
            const foundPrd = this.findEntity(this.products, prqtt.productID)
            if(!foundPrd) {
                console.log(`Sản phẩm #${prqtt.productID} không tổn tại`)
                return null
            }
            try {
                foundPrd.sell(prqtt.quantity)
            } catch (err: any) {
                console.log(`Order sản phẩm ${foundPrd.name} bị lỗi`)
                orderItems.forEach(item => item.product.restock(item.quantity))
                return null
            }
            orderItems.push({product: foundPrd, quantity: prqtt.quantity})
        })
        const newOrder = new Order(foundCtm, orderItems)
        this.orders.push(newOrder)
        console.log(`Tạo đơn hàng thành công cho ${foundCtm.name} | Tổng: ${newOrder.totalAmount}`)
        return newOrder        
    }
    cancelOrder(orderID: number): void {
        const foundOrderIndex = this.orders.findIndex(index => index.id == orderID)
        if(foundOrderIndex == -1) {
            console.log("Không tìm thấy đơn hàng")
            return
        }
        this.orders[foundOrderIndex].products.forEach(item => item.product.restock(item.quantity))
        this.orders.splice(foundOrderIndex, 1)
        console.log(`Đã huỷ đơn #${orderID} và hoàn kho`)
    }
    listProducts(): void {
        const remainingQuantity = this.products.filter(product => product.stock > 0)
        if(remainingQuantity.length == 0) console.log("Không còn hàng trong kho")
        else remainingQuantity.forEach(product => console.log(`ID: ${product.id} | Tên: ${product.getProductInfo()} | ${product.getCategory()} | Giá bán: ${product.price} | Số lượng: ${product.stock}`))
    }
    listCustomerOrder(customerID: number): void {
        const orders = this.orders.filter(order => order.customer.id == customerID)
        if(orders.length == 0) console.log("Chưa có đơn hàng")
        orders.forEach(order => console.log(order.getDetails()))
    }
    countProductByCategory(): void {

    }
    updateProductStok(productID: number, newStock: number): void {
        const productIndex = this.products.findIndex(product => product.id == productID)
        if(productIndex == -1) console.log("Không tìm thấy sản phẩm")
        this.products[productIndex].stock = newStock
        console.log("Đã cập nhật tồn kho")
    }
    showProductDetails(productID: number): void {
        const foundPrd = this.products.find(product => product.id == productID)
        if(!foundPrd) console.log("Không tìm thấy sản phẩm")
        console.log(`Tên sản phẩm: ${foundPrd?.getProductInfo()} | ${foundPrd?.getCategory()} | Giá: ${foundPrd?.price} | Số lượng: ${foundPrd?.stock}`)
    }
}
import * as readline from "readline-sync"
class App {
    private store = new Store()
    private seed() {
        const c1 = this.store.addCustomer("Nguyễn Văn A", "nva@example.com", "Hà Đông - Hà Nội")
        const c2 = this.store.addCustomer("Nguyễn Văn B", "nvb@example.com", "Nam Từ Liêm - Hà Nội")

        this.store.addProduct(new ElectronicsProduct("Tai nghe bluetooth", 35000, 120, 3))
        this.store.addProduct(new ElectronicsProduct("Bàn phím cơ", 123000, 30, 6))
        this.store.addProduct(new ClothingProduct("Quần Jean", 350000, 120, "XL", "xanh dương"))
        this.store.addProduct(new ClothingProduct("Áo thun", 250000, 150, "XL", "màu ghi"))

        this.store.createOrder(1, [
            {productID: 1, quantity: 2},
            {productID: 2, quantity: 3}
        ])
    }
    private Menu(): void {
        console.log("_______________Hệ thống quản lý đơn hàng________________")
        console.log("1. Thêm khách hàng mới")
        console.log("2. Thêm sản phẩm mới")
        console.log("3. Tạo đơn hàng mới")
        console.log("4. Huỷ đơn hàng")
        console.log("5. Hiển thị danh sách sản phẩm còn hàng trong kho")
        console.log("6. Hiển thị danh sách đơn hàng của khách hàng")
        console.log("7. Tính và hiển thị tổng doanh thu của cửa hàng")
        console.log("8. Thống kê sản phẩm theo danh mục")
        console.log("9. Cập nhật tồn kho của sản phẩm")
        console.log("10. Tìm kiếm và hiển thị thông tin bằng ID")
        console.log("11. Xem thông tin chi tiết")
        console.log("12. Thoát chương trình")
    }
    run() {
        this.seed()
        let choice
        do {
            choice = parseInt(readline.question("Lựa chọn: "))
            switch (choice) {
                case 1:
                    let name = readline.question("Nhập tên khách hàng: ")
                    let email = readline.question("Nhập email: ")
                    let address = readline.question("Nhập địa chỉ: ")
                    this.store.addCustomer(name, email, address)
                    console.log("Thêm khách hàng thành công")
                    break
                case 2:
                    let type = readline.question("Chọn loại sản phẩm: 1. Đồ điện tử | 2. Quần áo: ")
                    let productName = readline.question("Nhập tên sản phẩm: ")
                    let price = parseInt(readline.question("Nhập giá bán: "))
                    let stock = parseInt(readline.question("Nhập số lượng: "))
                    if(type === "1") {
                        let warranty = parseInt(readline.question("Nhập thời gian bảo hành: "))
                        this.store.addProduct(new ElectronicsProduct(productName, price, stock, warranty))
                    } else {
                        let size = readline.question("Nhập kích cỡ: ")
                        let color = readline.question("Nhập màu sắc: ")
                        this.store.addProduct(new ClothingProduct(productName, price, stock, size, color))
                    }
                    console.log("Thêm sản phẩm thành công")
                    break
                case 3:
                    let customerID = parseInt(readline.question("Nhập ID khách hàng: "))
                    let numProduct = parseInt(readline.question("Nhập số lượng sản phẩm muốn mua: "))
                    let orderItems: {productID: number, quantity: number}[] = []
                    for(let i = 0; i < numProduct; i++) {
                        let productID = parseInt(readline.question(`Nhập ID sản phẩm muốn mua thứ ${i + 1}: `))
                        let quantity = parseInt(readline.question("Nhập số lượng muốn mua: "))
                        orderItems.push({productID: productID, quantity: quantity})
                    }
                    this.store.createOrder(customerID, orderItems)
                    break
                case 4:
                    let orderID = parseInt(readline.question("Nhập ID đơn hàng muốn huỷ: "))
                    this.store.cancelOrder(orderID)
                    break
                case 5:
                    this.store.listProducts()
                    break
                case 6:
                    customerID = parseInt(readline.question("Nhập ID khách hàng: "))
                    this.store.listCustomerOrder(customerID)
                    break
                case 7:
                    console.log(`Tổng doanh thu: ${this.store.orders.reduce((sum, order) => sum + order.totalAmount, 0)} VND`)
                    break
                case 8:
                    console.log("Thống kê sản phẩm theo danh mục: ")
                    const categories = this.store.getAllProduct().reduce((acc: {countElectronic: number, countClose: number}, product) => {
                        if(product instanceof ElectronicsProduct) acc.countElectronic += product.stock
                        else if (product instanceof ClothingProduct) acc.countClose += product.stock
                        return acc
                    }, {countElectronic: 0, countClose: 0})
                    console.log(`Đồ điện tử: ${categories.countElectronic}`)
                    console.log(`Quần áo: ${categories.countClose}`)
                    break
                case 9:
                    let productID = parseInt(readline.question("Nhập ID sản phẩm: "))
                    let newStock = parseInt(readline.question("Nhập số lượng tồn kho mới: "))
                    this.store.updateProductStok(productID, newStock)
                    console.log("Cập nhật tồn kho thành công")
                    break
                case 10:
                    const serchType = readline.question("Tìm kiếm: (1. Khách hàng | 2. Sản phẩm)")
                    let id = parseInt(readline.question("Nhập ID tìm kiếm: "))
                    if(serchType == "1") console.log(this.store.findEntity(this.store.customers, id)?.getDetails() || "Không tìm thấy khách hàng")
                    else console.log(this.store.findEntity(this.store.products, id)?.getProductInfo() || "Không tìm thấy sản phẩm")
                    break
                case 11:
                    productID = parseInt(readline.question("Nhập ID sản phẩm"))
                    this.store.showProductDetails(productID)
                    break
                case 12:
                    console.log("Thoát chương trình")
                    break
                default: console.log("Vui lòng chọn lại")
            }
        } while (choice != 12)
    }
}

new App().run()