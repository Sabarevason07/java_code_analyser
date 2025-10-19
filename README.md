# ⚡ Java Complexity Analyzer

A web-based tool that analyzes Java code and estimates **time and space complexity** along with detailed metrics such as loops, recursions, arrays, and collection operations.

---

## 🌟 Features

- **⏱ Time Complexity Analysis:** Detects loops, nested loops, recursion, and sorting to estimate Big O notation.
- **💾 Space Complexity Analysis:** Tracks array and collection usage to estimate memory footprint.
- **📊 Metrics Breakdown:** Counts loops, nested loops, recursions, arrays, collections, and operations (add, get, contains, sort).
- **🧩 Collection Support:** Detects ArrayList, LinkedList, HashMap, HashSet, TreeMap, TreeSet, Queue, Stack, etc.
- **⚡ Real-Time Feedback:** Instant analysis via a user-friendly React interface.
- **🖥 Full-Stack:** Node.js backend spawns Java analyzer processes using JavaParser.
- **🖼 Time Complexity Visuals:** Shows images/icons for detected complexities (O(1), O(n), O(n²), O(log n), O(n log n), O(2ⁿ)).

---

## 🛠 Tech Stack

- **Frontend:** React.js, Tailwind CSS  
- **Backend:** Node.js (Express)  
- **Java Parsing:** JavaParser  
- **Build & Dependency Management:** Maven  

---

## 🚀 Getting Started

### 1. Clone the Repository

git clone https://github.com/your-username/java-complexity-analyzer.git
cd java-complexity-analyzer

### 2. Build the Java Analyzer
# Compile Java analyzer code
mvn compile

# Copy dependencies to target/dependency folder
mvn dependency:copy-dependencies -DoutputDirectory=target/dependency

### 3. Start the Backend Server
node server.js


Backend runs on http://localhost:4000
Endpoint for code analysis: POST /analyze

### 4. Start the React Frontend 
npm install
npm start


Frontend runs on http://localhost:3000   
Paste Java code in the editor and click Analyze

### 5. Closing the Terminal / Bash  

Stop running processes (like npm start or java) using Ctrl + C.  

Close Bash / terminal:  

Linux/macOS/WSL:

exit


or Ctrl + D

Windows / PowerShell / CMD:  

exit  


or click the X button  

📋 Example  

Input Java Code:  

public class ArraySum {
    public static void main(String[] args) {   
        int[] arr = {2, 4, 6, 8, 10};    
        int sum = 0;   
        for (int num : arr) sum += num;    
        System.out.println(sum);   
    }   
}


### Output JSON:

{   
  "time": "O(n)",   
  "space": "O(1)",   
  "loops": 1,    
  "nestedLoops": 0,    
  "recursions": 0,    
  "arraysCreated": 1,    
  "arrayAccesses": 5,    
  "collectionsTotal": 0,    
  "collectionBreakdown": {},   
  "ops": {    
    "addOps": 0,    
    "getOps": 0,    
    "containsOps": 0,   
    "sortCalls": 0   
  }  
}   


### sample

<img width="1887" height="902" alt="image" src="https://github.com/user-attachments/assets/301187e0-06aa-43c7-9784-8089234950ca" />
