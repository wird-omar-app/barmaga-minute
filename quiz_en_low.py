# -*- coding: utf-8 -*-
"""English quizzes for python levels 1-35 (Omar's rule: every exam and quiz in English)."""

QUIZ_EN_LOW = {}

QUIZ_EN_LOW[1] = [
  ("What does this line print?  print(\"hello\")",
   ["hello", "the word print", "nothing, the code is incomplete"], 0,
   "print writes whatever is inside the parentheses. The quotes mark text, so they are not printed."),
  ("What happens if you write print(hello) with no quotes?",
   ["Python looks for a variable named hello and raises NameError",
    "It prints hello normally",
    "It prints the quotes as well"], 0,
   "Without quotes Python treats hello as a name it must look up, and it does not exist."),
  ("What is the job of the quotes in print(\"Omar\")?",
   ["They tell Python the content is text, not code", "They add a space", "They make the code run faster"], 0,
   "Quotes are what separate a string from a variable name or command."),
]

QUIZ_EN_LOW[2] = [
  ("What does this line do?  name = \"Omar\"",
   ["Stores the text \"Omar\" in a variable called name",
    "Compares name with the word Omar",
    "Prints Omar on the screen"], 0,
   "A single = assigns a value; comparison uses ==."),
  ("Which value is an integer?",
   ["42", "\"42\"", "4.2", "True"], 0,
   "42 has no quotes and no decimal point, so it is an int."),
  ("What is the type of x after x = \"5\"?",
   ["str", "int", "float", "bool"], 0,
   "Anything inside quotes is a string, even when it looks like a number."),
]

QUIZ_EN_LOW[3] = [
  ("What is the result of 7 // 2 ?",
   ["3", "3.5", "4", "1"], 0,
   "// is floor division, so it drops the remainder."),
  ("What does \"ab\" * 2 produce?",
   ["abab", "ab ab", "an error", "ab2"], 0,
   "Multiplying a string by an integer repeats it."),
  ("What does 10 % 3 return?",
   ["1", "3", "0.33", "3.1"], 0,
   "% returns the remainder of the division."),
]

QUIZ_EN_LOW[4] = [
  ("When does the code inside an if block run?",
   ["Only when the condition is True", "Always", "Only when the condition is False", "Only once per file"], 0,
   "if runs its block when the condition evaluates to True."),
  ("What does this print?  x = 5\\nif x > 3:\\n    print(\"big\")",
   ["big", "nothing", "an error", "5"], 0,
   "5 > 3 is True, so the block runs."),
  ("Which operator checks equality?",
   ["==", "=", "=>", "equals"], 0,
   "= assigns; == compares."),
]

QUIZ_EN_LOW[5] = [
  ("How many times does this loop run?  for i in range(3):",
   ["3", "2", "4", "forever"], 0,
   "range(3) gives 0, 1, 2, so three iterations."),
  ("What is the difference between for and while?",
   ["for repeats over a known sequence, while repeats until a condition turns false",
    "for is faster than while",
    "while cannot use break",
    "They are identical"], 0,
   "for iterates a sequence; while checks a condition each round."),
  ("What does break do inside a loop?",
   ["Stops the loop immediately", "Skips the current round only", "Restarts the loop", "Pauses for one second"], 0,
   "break exits the loop; continue skips to the next round."),
]
