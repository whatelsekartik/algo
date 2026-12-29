## Read rows
### Filter and order
~~~sql
SELECT student_id, score
FROM attempts
WHERE score >= 70
ORDER BY score DESC, student_id ASC;
~~~

A second ordering key makes equal scores easier to compare.

### Find missing scores
~~~sql
SELECT student_id
FROM attempts
WHERE score IS NULL;
~~~

An equality comparison with NULL evaluates to unknown, so it cannot select missing scores.

## Summarize
### Group and filter groups
~~~sql
SELECT student_id, AVG(score) AS average_score
FROM attempts
WHERE score IS NOT NULL
GROUP BY student_id
HAVING COUNT(*) >= 3;
~~~

WHERE filters rows before grouping. HAVING keeps students with at least three graded attempts.

### Keep students with no submissions
~~~sql
SELECT s.id, COUNT(a.student_id) AS submissions
FROM students s
LEFT JOIN attempts a ON a.student_id = s.id
GROUP BY s.id;
~~~

COUNT(*) includes the unmatched row. Counting a non-null match column gives zero for students with no attempts.

### Rank within each subject
~~~sql
SELECT subject, student_id, score,
       DENSE_RANK() OVER (
         PARTITION BY subject ORDER BY score DESC
       ) AS position
FROM attempts
WHERE score IS NOT NULL;
~~~

Ties get the same rank. The next rank follows without a gap.

## Practice
### Check aggregation
~~~sql
WITH marks(score) AS (VALUES (90), (60), (NULL))
SELECT COUNT(*) AS rows_seen, COUNT(score) AS graded,
       AVG(score) AS mean_score
FROM marks;
~~~

In SQLite or PostgreSQL this gives 3 rows, 2 grades and an average of 75.
