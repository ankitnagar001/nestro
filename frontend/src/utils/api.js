import client from "./helper";

// product fetch api 

export const fetchProduct = (params = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.append("category", params.category);
    if (params.room) query.append("room", params.room);
    if (params.min) query.append("min", params.min);
    if (params.max) query.append("max", params.max);
    if (params.stock !== undefined && params.stock !== null && params.stock !== "") query.append("stock", params.stock);
    if (params.status !== undefined && params.status !== null && params.status !== "") query.append("status", params.status);
    if (params.bestSeller !== undefined && params.bestSeller !== null) query.append("bestSeller", params.bestSeller);
    if (params.newArrival !== undefined && params.newArrival !== null) query.append("newArrival", params.newArrival);
    if (params.featured !== undefined && params.featured !== null) query.append("featured", params.featured);
    if (params.search) query.append("search", params.search);
    if (params.sort) query.append("sort", params.sort);
    if (params.page) query.append("page", params.page);
    if (params.limit) query.append("limit", params.limit);

    const qs = query.toString();
    const url = qs ? `/product?${qs}` : "/product";

    return client.get(url).then(
        (res) => {
            if (res.data.success) {
                return {
                    products: res.data.products || [],
                    total: res.data.total ?? (res.data.products?.length || 0),
                    pages: res.data.pages || 1,
                    success: true,
                }
            }

            return {
                products: [],
                total: 0,
                pages: 1,
                success: false,
            }
        }
    ).catch(
        () => {
            return {
                products: [],
                total: 0,
                pages: 1,
                success: false,
            }
        }
    )
}

export const fecthproductById = async (id) => {
    try {
        const res = await client.get(`/product/${id}`)

        if (res.data.success) {
            return {
                product: res.data.productId,
                success: res.data.success
            }
        }
        return {
            product: null,
            success: false
        }

    } catch (error) {
        console.log(error)
        return {
            product: null,
            success: false
        }
    }
}

// all category api 

export const fecthcategoryid = (id) => {
    return client.get(`/categories/${id}`).then(
        (res) => {
            if (res.data.success) {
                return {
                    success: res.data.success,
                    res: res.data.categoryID
                }
            }
            return {
                success: false,
                res: null
            }
        }
    ).catch(
        () => {
            return {
                success: false,
                res: null
            }
        }
    )
}

export const fecthcategory = (params = {}) => {
    const query = new URLSearchParams();
    if (params.status !== undefined && params.status !== null) query.append("status", params.status);
    if (params.limit) query.append("limit", params.limit);
    const qs = query.toString();
    return client.get(qs ? `/categories?${qs}` : "/categories").then(
        (res) => {
            if (res.data.success) {
                return {
                    data: res.data.category || []
                }
            }
            return {
                data: []
            }
        }
    ).catch(
        () => {
            return {
                data: []
            }
        }
    )
}



// rooom fecth api 

export const fectroomApi = () => {
    return client.get("/room-type").then(
        (res) => {

            if (res.data.success) {
                return {
                    data: res.data.room
                }
            }

            return {
                data: []
            }
        }
    ).catch(
        () => {
            return {
                data: []
            }
        }
    )

}

export const fectroomtypeid = (id) => {
    return client.get(`/room-type/${id}`).then(
        (res) => {
            if (res.data.success) {
                return {
                    success: res.data.success,
                    data: res.data.data
                }
            }

            return {
                success: false,
                data: []

            }

        }
    ).catch(
        () => {
            return {
                data: []
            }
        }
    )
}


// user apiii 


export const FecthAllUser = async () => {
    try {
        const res = await client.get("/user/alluser")

        if (res.data.success) {
            return {
                data: res.data.data || [],
                success: true
            }
        }

        return {
            data: [],
            success: false
        }

    } catch (error) {
        return {
            data: [],
            success: false
        }
    }
}

export const fetchAllOrders = async () => {
    try {
        const res = await client.get("/order/all");
        if (res.data.success) {
            return { data: res.data.orders || [], success: true };
        }
        return { data: [], success: false };
    } catch (error) {
        return { data: [], success: false };
    }
};

export const fetchAllContacts = async () => {
    try {
        const res = await client.get("/contact");
        if (res.data.success) {
            return { data: res.data.contacts || [], success: true };
        }
        return { data: [], success: false };
    } catch (error) {
        return { data: [], success: false };
    }
};

