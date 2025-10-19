import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.github.javaparser.JavaParser;
import com.github.javaparser.ParseResult;
import com.github.javaparser.ast.CompilationUnit;
import com.github.javaparser.ast.Node;
import com.github.javaparser.ast.body.MethodDeclaration;
import com.github.javaparser.ast.expr.ArrayAccessExpr;
import com.github.javaparser.ast.expr.ArrayCreationExpr;
import com.github.javaparser.ast.expr.MethodCallExpr;
import com.github.javaparser.ast.stmt.DoStmt;
import com.github.javaparser.ast.stmt.ForStmt;
import com.github.javaparser.ast.stmt.WhileStmt;

public class Analyzer {
    public static void main(String[] args) {
        try {
            // 1️⃣ Read Java source code
            StringBuilder sb = new StringBuilder();
            try (BufferedReader br = new BufferedReader(new InputStreamReader(System.in))) {
                String line;
                while ((line = br.readLine()) != null) {
                    sb.append(line).append("\n");
                }
            }
            String source = sb.toString().trim();
            if (source.isEmpty()) {
                System.out.println("{\"error\":\"No input code received\"}");
                return;
            }

            // 2️⃣ Parse with JavaParser
            JavaParser parser = new JavaParser();
            ParseResult<CompilationUnit> result = parser.parse(source);
            if (!result.getResult().isPresent()) {
                System.out.println("{\"error\":\"Failed to parse Java source\"}");
                return;
            }
            CompilationUnit cu = result.getResult().get();

            // 3️⃣ Count loops
            int forLoops = cu.findAll(ForStmt.class).size();
            int whileLoops = cu.findAll(WhileStmt.class).size();
            int doWhileLoops = cu.findAll(DoStmt.class).size();
            int loopCount = forLoops + whileLoops + doWhileLoops;

            // 4️⃣ Detect nested loops
            int nestedLoopCount = 0;
            List<Node> allLoops = new ArrayList<>();
            allLoops.addAll(cu.findAll(ForStmt.class));
            allLoops.addAll(cu.findAll(WhileStmt.class));
            allLoops.addAll(cu.findAll(DoStmt.class));
            for (Node loop : allLoops) {
                long inner = loop.findAll(ForStmt.class).size()
                        + loop.findAll(WhileStmt.class).size()
                        + loop.findAll(DoStmt.class).size() - 1;
                if (inner > 0) nestedLoopCount++;
            }

            // 5️⃣ Detect recursion (method calling itself)
            int recursionCount = 0;
            for (MethodDeclaration m : cu.findAll(MethodDeclaration.class)) {
                String name = m.getNameAsString();
                long selfCalls = m.findAll(MethodCallExpr.class)
                        .stream()
                        .filter(c -> c.getNameAsString().equals(name))
                        .count();
                recursionCount += selfCalls > 0 ? (int) selfCalls : 0;
            }

            // 6️⃣ Arrays and array access
            int arrayCreations = cu.findAll(ArrayCreationExpr.class).size();
            int arrayAccesses = cu.findAll(ArrayAccessExpr.class).size();

            // 7️⃣ Detect Collections
            String cuText = cu.toString();
            String[] collectionTypes = {
                "ArrayList", "LinkedList", "HashMap", "HashSet", "TreeMap",
                "TreeSet", "Queue", "Deque", "PriorityQueue", "Stack"
            };
            Map<String, Integer> collCounts = new LinkedHashMap<>();
            int totalCollections = 0;
            for (String t : collectionTypes) {
                int count = cuText.split(t, -1).length - 1;
                collCounts.put(t, count);
                totalCollections += count;
            }

            // 8️⃣ Detect operations (add, put, get, contains, sort)
            int addOps = cu.findAll(MethodCallExpr.class)
                    .stream()
                    .filter(m -> List.of("add", "put", "offer").contains(m.getNameAsString()))
                    .collect(Collectors.toList()).size();

            int getOps = cu.findAll(MethodCallExpr.class)
                    .stream()
                    .filter(m -> List.of("get", "peek", "poll").contains(m.getNameAsString()))
                    .collect(Collectors.toList()).size();

            int containsOps = cu.findAll(MethodCallExpr.class)
                    .stream()
                    .filter(m -> List.of("contains", "containsKey").contains(m.getNameAsString()))
                    .collect(Collectors.toList()).size();

            int sortCalls = cu.findAll(MethodCallExpr.class)
                    .stream()
                    .filter(m -> m.toString().contains("Collections.sort") || m.getNameAsString().equals("sort"))
                    .collect(Collectors.toList()).size();

            // 9️⃣ Improved heuristic complexity estimation
            String timeComplexity = "O(1)";
            if (nestedLoopCount > 0) timeComplexity = "O(n^2)";
            else if (loopCount > 0 && recursionCount > 0) timeComplexity = "O(n log n)";
            else if (loopCount > 0) timeComplexity = "O(n)";   // ✅ treat any loop as O(n)
            else if (recursionCount > 0) timeComplexity = "O(2^n)";

            if (sortCalls > 0) timeComplexity = "O(n log n)";
            if ((addOps + getOps + containsOps) > 20 && loopCount > 0) timeComplexity = "O(n^2)";

            String spaceComplexity = "O(1)";
            if (arrayCreations + totalCollections > 0) spaceComplexity = "O(n)";
            if (totalCollections > 5) spaceComplexity = "O(n^2)";

            // 10️⃣ Build JSON output
            StringBuilder sbOut = new StringBuilder();
            sbOut.append("{");
            sbOut.append("\"loops\":").append(loopCount).append(",");
            sbOut.append("\"nestedLoops\":").append(nestedLoopCount).append(",");
            sbOut.append("\"recursions\":").append(recursionCount).append(",");
            sbOut.append("\"arraysCreated\":").append(arrayCreations).append(",");
            sbOut.append("\"arrayAccesses\":").append(arrayAccesses).append(",");
            sbOut.append("\"collectionsTotal\":").append(totalCollections).append(",");
            sbOut.append("\"collectionBreakdown\":{");
            boolean first = true;
            for (Map.Entry<String, Integer> e : collCounts.entrySet()) {
                if (!first) sbOut.append(",");
                sbOut.append("\"").append(e.getKey()).append("\":").append(e.getValue());
                first = false;
            }
            sbOut.append("},");
            sbOut.append("\"ops\":{\"addOps\":").append(addOps)
                    .append(",\"getOps\":").append(getOps)
                    .append(",\"containsOps\":").append(containsOps)
                    .append(",\"sortCalls\":").append(sortCalls).append("},");
            sbOut.append("\"time\":\"").append(timeComplexity).append("\",");
            sbOut.append("\"space\":\"").append(spaceComplexity).append("\"");
            sbOut.append("}");

            System.out.println(sbOut.toString());

        } catch (Exception e) {
            System.out.println("{\"error\":\"" + e.getMessage().replace("\"", "'") + "\"}");
        }
    }
}
