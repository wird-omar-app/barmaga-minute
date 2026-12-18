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

QUIZ_EN_LOW2[11] = [
  ("What does enumerate(names) give you?",
   ["Index and value pairs", "Only the values", "A sorted list", "The length of the list"], 0,
   "enumerate pairs each item with its position."),
  ("What does zip(a, b) do?",
   ["Pairs items from a and b by position", "Joins two strings", "Sorts both lists", "Multiplies the lists"], 0,
   "zip walks two sequences together."),
  ("What does [n * 2 for n in nums if n > 2] produce?",
   ["A list of doubled values greater than 2", "Only the values greater than 2", "A dict", "An error"], 0,
   "The comprehension filters first, then applies the expression."),
]

QUIZ_EN_LOW2[12] = [
  ("Which block runs only when no error happened?",
   ["else", "except", "finally", "raise"], 0,
   "else runs after try succeeds."),
  ("What is the risk of except Exception: pass ?",
   ["It hides real bugs and lets the program continue with wrong values",
    "It is slower than a specific except",
    "It closes the program",
    "It only works in Python 2"], 0,
   "Catching everything silently removes the evidence you need."),
  ("What does raise ValueError(\"bad\") do?",
   ["Stops the function and reports the error to the caller", "Prints the message", "Returns the message", "Retries the call"], 0,
   "raise signals an error that callers can catch."),
]

QUIZ_EN_LOW2[13] = [
  ("What does *args collect?",
   ["Extra positional arguments as a tuple", "Named arguments as a dict", "The return value", "Nothing"], 0,
   "*args packs extra positional arguments."),
  ("What does a lambda let you do?",
   ["Write a small anonymous function in one expression", "Create a class", "Loop faster", "Import a module"], 0,
   "lambda builds a short inline function."),
  ("Why is def f(items=[]) risky?",
   ["The list is created once and shared across calls", "It raises SyntaxError", "It copies the list every call", "It makes items required"], 0,
   "Default values are evaluated once at definition time."),
]

QUIZ_EN_LOW2[14] = [
  ("Which line imports only sqrt from math?",
   ["from math import sqrt", "import sqrt", "import math.sqrt", "using math.sqrt"], 0,
   "from X import Y brings a single name."),
  ("What does random.choice(items) return?",
   ["One random item from the sequence", "A sorted copy", "A random number between 0 and 1", "The length"], 0,
   "choice picks one element at random."),
  ("Why avoid naming your file random.py?",
   ["It shadows the standard library module", "Python rejects the name", "It breaks encoding", "It cannot be imported"], 0,
   "Your file would win over the standard module."),
]

QUIZ_EN_LOW2[15] = [
  ("What does __init__ do?",
   ["Sets up a new instance when it is created", "Deletes the instance", "Prints the object", "Creates a new class"], 0,
   "__init__ runs automatically at instance creation."),
  ("What does self refer to?",
   ["The instance the method was called on", "The class", "The parent class", "A global variable"], 0,
   "self is the instance passed automatically."),
  ("Where should a per-instance list attribute be created?",
   ["Inside __init__ as self.items = []", "At class level as items = []", "In a module variable", "In __str__"], 0,
   "A class-level list is shared by all instances."),
]

QUIZ_EN_LOW2[16] = [
  ("What does class Child(Parent): mean?",
   ["Child inherits from Parent", "Parent inherits from Child", "Child replaces Parent", "It copies Parent"], 0,
   "The class in parentheses is the parent."),
  ("What is super() used for?",
   ["Calling the parent class implementation", "Creating an instance", "Deleting attributes", "Importing a module"], 0,
   "super() reaches the parent's method, usually __init__."),
  ("What does isinstance(x, Account) check?",
   ["Whether x is an Account or a subclass of it", "Whether x is exactly Account", "Whether Account exists", "The type of the class name"], 0,
   "isinstance also accepts subclasses."),
]

QUIZ_EN_LOW2[17] = [
  ("What does sorted(nums) return?",
   ["A new sorted list, leaving nums unchanged", "nums sorted in place", "The largest value", "A tuple"], 0,
   "sorted returns a new list; list.sort changes the list itself."),
  ("What does nums.sort(reverse=True) do?",
   ["Sorts the list in place, largest first", "Returns a reversed copy", "Removes duplicates", "Sorts a copy"], 0,
   "sort works in place and reverse flips the order."),
  ("Which call finds the position of a value in a list?",
   ["nums.index(value)", "nums.find(value)", "nums.search(value)", "value in nums"], 0,
   "index returns the position; `in` only returns True or False."),
]

QUIZ_EN_LOW2[18] = [
  ("What does \"  hi  \".strip() return?",
   ["hi", "  hi  ", "hi  ", "an error"], 0,
   "strip removes whitespace from both ends."),
  ("What does input() always return?",
   ["A string", "An integer", "A float", "Whatever you typed, with its type"], 0,
   "input returns text, so numbers need int() or float()."),
  ("How do you check that a string is all digits?",
   ["text.isdigit()", "text.number()", "int(text) == text", "text.isint"], 0,
   "isdigit returns True when every character is a digit."),
]

QUIZ_EN_LOW2[19] = [
  ("What does a nested loop do?",
   ["Runs the inner loop fully for every round of the outer loop", "Runs two loops in parallel", "Skips every other item", "Runs once"], 0,
   "The inner loop completes for each outer iteration."),
  ("How many times does the inner block run?  for i in range(3):\\n    for j in range(2):",
   ["6", "5", "3", "2"], 0,
   "3 outer rounds times 2 inner rounds."),
  ("Why can nested loops be slow on big data?",
   ["The work multiplies: n times m iterations", "Python limits loops to 100 rounds", "They use more memory per item", "They cannot be broken"], 0,
   "Cost grows as the product of both sizes."),
]

QUIZ_EN_LOW2[20] = [
  ("What is the first step in a small invoice project?",
   ["Decide the data you need for each line and the total", "Write the print statements", "Pick colours", "Open a database"], 0,
   "The data shape decides everything else."),
  ("How should the total be computed?",
   ["Sum of quantity times price for each line", "The last price only", "A fixed number", "The number of lines"], 0,
   "Each line contributes qty * price."),
  ("Why keep the calculation in a function?",
   ["So it can be tested and reused instead of copied", "To make it slower", "Because Python requires it", "To hide the numbers"], 0,
   "A function keeps one source of truth for the rule."),
]
