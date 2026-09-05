function displayStudent(student){
    console.log(student.name);
    console.log(student.age)
}
let student_arr=[
    {
    name:"Prachi",
    age:19
},
{
     name:"Riya",
    age:20
},
 {name:"Amit",
    age:22
 }
];
function displayStudents(data){
    for(let student of data ){
        console.log(student.name,student.age);
    }
}
displayStudents(student_arr);
let student={
    name:"Prachi",
    marks:[80, 75 , 90]
}