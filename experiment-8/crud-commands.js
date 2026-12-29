use studentDB

db.students.insertMany([
  { name: "Aarav", age: 20 },
  { name: "Diya", age: 21 },
  { name: "Kabir", age: 19 },
  { name: "Meera", age: 23 },
  { name: "Riya", age: 22 }
])

db.students.find()

db.students.find({ age: { $gt: 20 } })

db.students.updateOne(
  { name: "Diya" },
  { $set: { age: 22 } }
)

db.students.deleteOne({ name: "Meera" })

db.students.find()
