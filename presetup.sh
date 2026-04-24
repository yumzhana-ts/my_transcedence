#!/bin/bash

# ------------------------------
# Base folder for all bind-mounted volumes
# ------------------------------
VOLUMES_BASE="$HOME/data"

# Bind-mounted volumes
VOLUME_FRONTEND_STATIC="$VOLUMES_BASE/frontend"   # maps to project frontend static
VOLUME_DATABASE="$VOLUMES_BASE/database"          # maps to project database

# ------------------------------
# Project folders (inside project root)
# ------------------------------
PROJECT_BACKEND_DIR="backend"
PROJECT_BACKEND_SUBDIRS=("app" "pages")

PROJECT_FRONTEND_DIR="frontend"
PROJECT_FRONTEND_SUBDIRS=("app" "pages" "styles" "static")  # static here is project-local

# ------------------------------
# Functions
# ------------------------------
create_folders() {
    local base_dir=$1
    shift
    local subdirs=("$@")
    
    mkdir -p "$base_dir"
    for subdir in "${subdirs[@]}"; do
        mkdir -p "$base_dir/$subdir"
    done

    echo "Created folders for $base_dir: ${subdirs[*]}"
}

set_permissions() {
    local dir=$1
    chmod -R 777 "$dir"
    echo "Set full permissions (777) for $dir"
}

copy_public_files_to_volume() {
    local src_dir="$1/public"
    local dest_dir="$2"
    
    if [ -d "$src_dir" ]; then
        cp -r "$src_dir/"* "$dest_dir/"
        echo "Copied public files from $src_dir to $dest_dir"
    fi
}

# ------------------------------
# Main script
# ------------------------------

# Project folders
create_folders "$PROJECT_BACKEND_DIR" "${PROJECT_BACKEND_SUBDIRS[@]}"
create_folders "$PROJECT_FRONTEND_DIR" "${PROJECT_FRONTEND_SUBDIRS[@]}"

# Bind-mounted volumes
for volume in "$VOLUME_FRONTEND_STATIC" "$VOLUME_DATABASE"; do
    if [ ! -d "$volume" ]; then
        mkdir -p "$volume"
        echo "Created bind-mounted volume: $volume"
    else
        echo "Bind-mounted volume already exists: $volume"
    fi
    set_permissions "$volume"
done

# Copy public files to frontend volume
copy_public_files_to_volume "$PROJECT_FRONTEND_DIR" "$VOLUME_FRONTEND_STATIC"

echo "All project folders and bind-mounted volumes are ready."