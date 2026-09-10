function GetData(dataId) {

    return new promoise((resolve, reject) => {
        setTimeout(() => {
            console.log("data", dataId);
            resolve("success");
        }, 3000);
    });
}

GetData(1)
.then((res)=>{
    return GetData(2);
})