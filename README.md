# Project Documentation

## Database Operations (Prisma)

### Setup and Migration Commands

```bash
# Generate Prisma client
pnpm dlx prisma generate

# Format Prisma schema
pnpm dlx prisma format

# Create and run database migration
pnpm dlx prisma migrate --name init

# Push schema changes to database
pnpm dlx prisma db push
```

## Git Operations

### Creating Archive Files

#### Export Branch as Tar Archive

```bash
# Method 1: Archive excluding .env files
git archive --format=tar HEAD | tar -tf - | grep -v -E '\.(env|env\..\*)$' | tar --create --files-from - | gzip > main-branch-no-env.tar.gz

# Method 2: Simple archive with prefix
git archive --format=tar.gz --prefix=main-branch/ HEAD > main-branch-no-env.tar.gz
```

#### Extract Archive

```bash
# Extract the created archive
tar -xzf main-branch-no-env.tar.gz
```

### Creating Patches

#### Patch Single Commit

```bash
# Method 1: Patch specific commit
git format-patch --root --stdout --commit-id <commit_id> > commit.patch

# Method 2: Patch last commit
git format-patch -1

# Method 3: Patch specific commit by SHA
git format-patch -1 <commit-sha>
```

#### Patch Multiple Commits

```bash
# Patch last N commits
git format-patch -n HEAD~n

# Patch last 3 commits
git format-patch -3

# Patch range of commits (from commit A to commit B)
git format-patch <commit-A>..<commit-B>

# Patch all commits from specific commit to HEAD
git format-patch <commit-sha>..HEAD

# Patch all commits since a specific commit (inclusive)
git format-patch <commit-sha>^..HEAD

# Patch commits in a specific branch not in main
git format-patch main..feature-branch

# Output all patches to a single file
git format-patch --stdout HEAD~5..HEAD > last-5-commits.patch
```

#### Patch Entire Branch

```bash
# Create patch for entire branch from root
git format-patch --root --stdout > branch.patch

# Create patches for each commit in current branch
git format-patch origin/main

# Create numbered patch files for each commit
git format-patch --numbered HEAD~5..HEAD
```

#### Advanced Patch Options

```bash
# Create patch with cover letter (useful for patch series)
git format-patch --cover-letter HEAD~3..HEAD

# Create patch with specific subject prefix
git format-patch --subject-prefix="PATCH v2" HEAD~2..HEAD

# Create patch and include binary files
git format-patch --binary HEAD~1..HEAD

# Create patch with thread information (for email)
git format-patch --thread HEAD~2..HEAD
```

### Applying Patches

#### Basic Patch Application

```bash
# Apply a single patch file
git apply patch-file.patch

# Apply patch with index information
git apply --index patch-file.patch

# Check if patch can be applied without actually applying it
git apply --check patch-file.patch

# Apply patch and create commits (preserves author info)
git am patch-file.patch

# Apply multiple patch files
git am *.patch
```

#### Advanced Patch Application

```bash
# Apply patch interactively (review each hunk)
git apply --interactive patch-file.patch

# Apply patch with 3-way merge on conflicts
git am --3way patch-file.patch

# Skip current patch and continue with next
git am --skip

# Abort patch application and restore original state
git am --abort

# Continue after resolving conflicts
git am --continue

# Apply patch ignoring whitespace changes
git apply --ignore-whitespace patch-file.patch
```

### Patch Management

#### Patch Information and Validation

```bash
# Show what files would be affected by patch
git apply --stat patch-file.patch

# Show summary of changes in patch
git apply --summary patch-file.patch

# Validate patch format
git mailinfo < patch-file.patch

# Extract patch statistics
git apply --numstat patch-file.patch
```

## Usage Notes

- All commands use `pnpm` as the package manager
- Archive operations automatically exclude environment files for security
- Patches can be applied using `git apply` or `git am` commands
- Use `git am` for patches that should create commits (preserves authorship)
- Use `git apply` for patches that should only modify working directory
- Always test patches with `--check` before applying to avoid conflicts
- Use `--3way` option when applying patches that might have conflicts
