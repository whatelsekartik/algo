## Local work
### Inspect the three versions
The working tree is your current file. The index holds the proposed snapshot. HEAD points to the current commit.

~~~sh
git status --short
git diff -- src/app/page.tsx
git diff --cached
~~~

The first diff shows edits you have yet to stage. The second shows what the next commit would contain.

### Record one change
~~~sh
git switch -c notes/filters
git add -p
git diff --cached --stat
git commit -m "Filter notes by subject"
~~~

Use y to stage a hunk, n to skip it or s to split it. Add new files by name before committing.

### Undo staging without losing edits
~~~sh
git restore --staged notes.md
~~~

Check the file with git diff afterwards. Leaving out the staged option can discard working changes.

## Collaboration
### Review a branch
~~~sh
git fetch origin
git log --oneline origin/main..HEAD
git diff origin/main...HEAD
~~~

Two dots in the log select commits unique to your branch. Three dots in the diff compare your work against the common ancestor.

### Share your branch
~~~sh
git push -u origin HEAD
~~~

The upstream setting lets later pushes use the tracking branch.

### Handle a conflict
~~~sh
git status
git diff --name-only --diff-filter=U
~~~

Resolve both sides in the file and remove the conflict markers. Stage the resolved paths, run your tests and follow the continuation command printed by git status.

### Undo a shared change
~~~sh
git show HEAD
git revert HEAD
~~~

For an ordinary commit, revert creates a new commit that cancels its changes. Review the result before pushing.
