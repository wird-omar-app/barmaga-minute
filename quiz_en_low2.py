# -*- coding: utf-8 -*-
"""English quizzes for python levels 6-35."""

QUIZ_EN_LOW2 = {}

QUIZ_EN_LOW2[6] = [
  ("What does fruits[1] return for fruits = [\"apple\", \"banana\", \"cherry\"]?",
   ["banana", "apple", "cherry", "an error"], 0,
   "Indexes start at 0, so index 1 is the second item."),
  ("Which call adds an item to the end of a list?",
   ["fruits.append(\"date\")", "fruits.add(\"date\")", "fruits + \"date\"", "fruits.push(\"date\")"], 0,
   "append adds one item to the end of a list."),
  ("What does len([1, 2, 3]) return?",
   ["3", "2", "4", "1"], 0,
   "len returns the number of items."),
]

QUIZ_EN_LOW2[7] = [
  ("What is a function for?",
   ["Giving a name to a block of code so you can reuse it",
    "Making the program shorter only",
    "Storing data",
    "Printing text"], 0,
   "A function packages logic you can call many times with different inputs."),
  ("What does return do?",
   ["Sends a value back to the caller and ends the function",
    "Prints the value",
    "Restarts the function",
    "Declares a variable"], 0,
   "return ends the function and hands a value back."),
  ("What does this print?  def f(x):\\n    return x * 2\\nprint(f(4))",
   ["8", "4", "44", "an error"], 0,
   "f(4) returns 4 * 2 = 8."),
]

QUIZ_EN_LOW2[8] = [
  ("How do you read the value stored under the key \"name\"?",
   ["data[\"name\"]", "data.name", "data(0)", "data->name"], 0,
   "Square brackets with the key read a dict value."),
  ("What does data.get(\"age\", 0) do when the key is missing?",
   ["Returns 0 instead of raising KeyError", "Raises KeyError", "Adds the key with value 0", "Deletes the key"], 0,
   "get returns the default instead of failing."),
  ("Which structure is best for key to value lookup?",
   ["dict", "list", "tuple", "set"], 0,
   "A dict maps keys to values and looks them up fast."),
]

QUIZ_EN_LOW2[9] = [
  ("What does f\"Hi {name}\" do?",
   ["Inserts the value of name into the string", "Prints the literal text {name}", "Raises an error", "Joins two strings with a space"], 0,
   "f-strings evaluate the expressions inside the braces."),
  ("What does \"abc\".upper() return?",
   ["ABC", "abc", "Abc", "an error"], 0,
   "upper returns a new uppercase string."),
  ("What does \"a,b,c\".split(\",\") return?",
   ["['a', 'b', 'c']", "'abc'", "('a','b','c')", "an error"], 0,
   "split cuts the string at the separator and returns a list."),
]

QUIZ_EN_LOW2[10] = [
  ("What is the difference between a list and a tuple?",
   ["A tuple cannot be changed after creation", "A tuple can hold more items", "A list cannot be indexed", "There is no difference"], 0,
   "Tuples are immutable; lists can be modified."),
  ("What does a set guarantee?",
   ["No duplicate values", "Order is preserved", "Items are always numbers", "Index access"], 0,
   "A set keeps unique values only."),
  ("What does {1, 2, 2, 3} contain?",
   ["1, 2 and 3", "1, 2, 2 and 3", "an error", "only 1"], 0,
   "Duplicates collapse in a set."),
]
