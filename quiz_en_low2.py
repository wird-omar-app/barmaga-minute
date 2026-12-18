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

QUIZ_EN_LOW2[21] = [
  ("What does a number-guessing game need on every round?",
   ["Read a guess, compare it with the secret, and report higher or lower",
    "Print the secret first",
    "Restart the program",
    "Save to a file"], 0,
   "The loop compares and guides the player each round."),
  ("How do you keep the game running until the guess is right?",
   ["while guess != secret:", "for i in range(1):", "if guess == secret:", "return"], 0,
   "A while loop repeats until the condition turns false."),
  ("How do you get a random secret number between 1 and 100?",
   ["random.randint(1, 100)", "random.random(100)", "rand(100)", "int(100)"], 0,
   "randint includes both ends."),
]

QUIZ_EN_LOW2[22] = [
  ("What is the first step in solving a word problem?",
   ["Write down what is given and what must be produced", "Open the editor", "Pick a data type", "Print the answer"], 0,
   "Inputs and expected output come before code."),
  ("A taxi fare is 10 plus 3 per km. What is the formula?",
   ["fare = 10 + 3 * km", "fare = 10 * 3 + km", "fare = 3 + 10 * km", "fare = km / 3"], 0,
   "The fixed part is added to the per-km part."),
  ("Why test with a simple case you can compute by hand?",
   ["It proves the formula before trusting it on real data", "It runs faster", "Python requires it", "To avoid using functions"], 0,
   "A hand-checked case catches logic errors early."),
]

QUIZ_EN_LOW2[23] = [
  ("What data structure fits a task list?",
   ["A list of dicts, one dict per task", "A single string", "A number", "A set of integers"], 0,
   "Each task carries a title, a status and maybe a date."),
  ("How do you mark a task as done?",
   ["Update its status field and save the list", "Delete it", "Print it", "Create a new list"], 0,
   "The status field is what the rest of the program reads."),
  ("Why keep tasks in a file or database?",
   ["So the list survives after the program closes", "To make the code shorter", "Because lists cannot hold dicts", "To slow it down"], 0,
   "Memory is lost when the program ends."),
]

QUIZ_EN_LOW2[24] = [
  ("What does \",\".join(names) do?",
   ["Joins the items into one string separated by commas", "Splits the string at commas", "Removes commas", "Sorts the names"], 0,
   "join is the inverse of split."),
  ("What does \"a b c\".split() do with no argument?",
   ["Splits on any whitespace", "Splits on commas", "Returns the string unchanged", "Raises an error"], 0,
   "Without a separator split uses runs of whitespace."),
  ("What does text.strip() remove?",
   ["Spaces at both ends", "All spaces inside", "Newlines only", "The last character"], 0,
   "strip trims leading and trailing whitespace."),
]

QUIZ_EN_LOW2[25] = [
  ("What is recursion?",
   ["A function that calls itself on a smaller input", "A loop inside a loop", "A function with no return", "A module import"], 0,
   "Recursion solves a problem by reducing it each call."),
  ("What happens without a base case?",
   ["The calls never stop and Python raises RecursionError", "It runs faster", "It returns 0", "Python fixes it automatically"], 0,
   "Every recursion needs a stopping condition."),
  ("What is the base case of factorial?",
   ["factorial(0) = 1", "factorial(n) = n * factorial(n-1)", "factorial(1) = 0", "There is none"], 0,
   "The base case ends the chain of calls."),
]

QUIZ_EN_LOW2[26] = [
  ("What does sorted(words, key=len) do?",
   ["Sorts the words by their length", "Sorts alphabetically", "Removes short words", "Counts the words"], 0,
   "key picks the value used for comparison."),
  ("What is a lambda useful for here?",
   ["Passing a small comparison rule to sort", "Creating a class", "Importing a module", "Opening a file"], 0,
   "A lambda is a short inline function for the key."),
  ("What does sorted(rows, key=lambda r: r[\"price\"], reverse=True) return?",
   ["Rows ordered from the highest price", "Rows ordered from the lowest price", "Only the prices", "An error"], 0,
   "reverse=True flips the order to descending."),
]

QUIZ_EN_LOW2[27] = [
  ("Where should the rule \"no withdrawal above the balance\" live?",
   ["Inside the account class method", "In every place that calls withdraw", "In the print statement", "In a global variable"], 0,
   "One place for the rule means it cannot be skipped."),
  ("What does a method that raises ValueError on a bad amount protect?",
   ["The object's state from invalid data", "The speed of the program", "The output format", "The import order"], 0,
   "Validation keeps invalid values out of the object."),
  ("Why keep balance private to the object?",
   ["So changes go through the methods that enforce the rules", "To save memory", "Because Python forbids public attributes", "To print it faster"], 0,
   "Direct edits from outside would bypass the rules."),
]

QUIZ_EN_LOW2[28] = [
  ("What should the grades report show at minimum?",
   ["Each student's average and the class average", "Only the names", "Only the highest grade", "The raw file"], 0,
   "A report answers who is where and how the class is doing."),
  ("How do you compute a student's average?",
   ["Sum the grades and divide by their count", "Take the last grade", "Count the grades", "Sort the grades"], 0,
   "Average is total divided by how many."),
  ("What should happen with an empty grade list?",
   ["Return a clear message or None instead of dividing by zero", "Crash", "Return 0 silently", "Ignore the student"], 0,
   "Dividing by zero raises ZeroDivisionError."),
]

QUIZ_EN_LOW2[29] = [
  ("What makes code easy to read?",
   ["Clear names, small functions, and one job per block", "Short variable names like a, b, c", "Long comments everywhere", "Fewer lines at any cost"], 0,
   "Readability is about names and structure."),
  ("Why avoid repeating the same number in many places?",
   ["Changing the rule later means editing every copy and missing one", "It uses more memory", "Python forbids it", "It slows imports"], 0,
   "One named constant is a single source of truth."),
  ("What is a good sign that a function does too much?",
   ["Its name needs the word \"and\" to describe it", "It has a return value", "It takes arguments", "It has comments"], 0,
   "One job per function keeps it testable."),
]

QUIZ_EN_LOW2[30] = [
  ("What is the core of an inventory system?",
   ["Items with quantity, and operations that add and remove safely", "A pretty report", "A login screen", "A database server"], 0,
   "Stock movements and their rules are the heart of it."),
  ("What must happen before removing stock?",
   ["Check that enough quantity exists", "Print the item", "Sort the list", "Create a backup file"], 0,
   "Removing more than available would corrupt the numbers."),
  ("What is the next step after this course?",
   ["Practice by extending a project you already built", "Start a new language from zero", "Wait for a job", "Memorise syntax"], 0,
   "Extending working code builds real skill."),
]

QUIZ_EN_LOW2[31] = [
  ("Which mode appends to a file without erasing it?",
   ["\"a\"", "\"w\"", "\"r\"", "\"x\""], 0,
   "\"a\" keeps existing content and writes after it."),
  ("Why open files with encoding=\"utf-8\"?",
   ["So Arabic and other non-Latin text is written and read correctly", "It makes files smaller", "It is required by Python", "It locks the file"], 0,
   "Without it the default encoding can corrupt non-ASCII text."),
  ("Why use with open(...) as f:?",
   ["The file is closed automatically, even on errors", "It reads faster", "It creates the file", "It converts to JSON"], 0,
   "The context manager guarantees closing."),
]

QUIZ_EN_LOW2[32] = [
  ("Which call turns a CSV file into dicts per row?",
   ["csv.DictReader(f)", "csv.reader(f)", "json.load(f)", "f.readlines()"], 0,
   "DictReader uses the header row as keys."),
  ("What does json.loads(text) do?",
   ["Converts a JSON string into Python objects", "Reads a file", "Writes a file", "Validates a request"], 0,
   "loads works on a string; load works on a file."),
  ("Why is json.dumps(data, ensure_ascii=False) better for Arabic?",
   ["The Arabic text stays readable instead of escaped codes", "It runs faster", "It compresses the data", "It sorts the keys"], 0,
   "ensure_ascii=False keeps non-ASCII characters as they are."),
]

QUIZ_EN_LOW2[33] = [
  ("What is the point of splitting a project into modules?",
   ["Each file has one responsibility and changes stay local", "Python requires many files", "It runs faster", "It avoids functions"], 0,
   "Separation keeps the code testable and readable."),
  ("What does a virtual environment (venv) isolate?",
   ["The installed packages for one project", "The Python language itself", "The operating system", "The database"], 0,
   "venv keeps project dependencies apart."),
  ("What does requirements.txt hold?",
   ["The packages the project needs", "The source code", "The database password", "The test results"], 0,
   "It lets anyone install the same dependencies."),
]

QUIZ_EN_LOW2[34] = [
  ("What is the correct order of a data pipeline?",
   ["Read, clean, compute, report", "Report, read, clean, compute", "Compute, report, read", "Clean, read, report, compute"], 0,
   "Each step feeds the next."),
  ("Why count the rows that were skipped?",
   ["So the report shows how much data was excluded", "To make it slower", "Because CSV requires it", "To avoid functions"], 0,
   "Skipped rows are a data-quality fact."),
  ("Why keep each pipeline step in its own function?",
   ["So it can be tested and replaced without touching the rest", "To use more memory", "Because loops are forbidden", "To print more"], 0,
   "Isolated steps are easier to verify."),
]

QUIZ_EN_LOW2[35] = [
  ("When is a tuple a better choice than a list?",
   ["When the values must not change", "When you need append", "When you need sorting", "When you need indexing"], 0,
   "Tuples are immutable."),
  ("What does [n * 2 for n in nums if n > 2] return?",
   ["A list of doubled values greater than 2", "Only the values above 2", "A dict", "A tuple"], 0,
   "The comprehension filters then transforms."),
  ("What is the difference between a set and a list?",
   ["A set holds unique values with no order; a list keeps order and duplicates", "A set is faster to print", "A list cannot be sorted", "They are the same"], 0,
   "Sets are for membership and uniqueness."),
]
