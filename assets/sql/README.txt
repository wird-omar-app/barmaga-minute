sql-asm.js — SQLite compiled to JavaScript (sql.js 1.8.0, asm.js build)
--------------------------------------------------------------------
Source : https://github.com/sql-js/sql.js  (dist/sql-asm.js of v1.8.0)
SQLite : https://sqlite.org  (public domain)
License: MIT — Copyright (c) 2017 sql.js authors
         Permission is hereby granted, free of charge, to any person obtaining a copy
         of this software and associated documentation files (the "Software"), to deal
         in the Software without restriction, including without limitation the rights
         to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
         copies of the Software, and to permit persons to whom the Software is
         furnished to do so, subject to the following conditions:
         The above copyright notice and this permission notice shall be included in
         all copies or substantial portions of the Software.
         THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.

Why this build: the asm.js build is pure JavaScript, so it loads with no
WebAssembly and no extra .wasm file — it works the same from the website and
from inside the Android app (offline, file:// or http). No network calls.
