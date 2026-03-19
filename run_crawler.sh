#!/bin/bash

# 1. Define absolute paths (Cron doesn't know your $PATH)
PROJECT_DIR="/home/vboxuser/linux-crawler"
NODE_BIN=$(which node)

# 2. Navigate to the project directory
cd $PROJECT_DIR

# 3. Execute the crawler and append both output and errors to a cron log
echo "--- Cron Task Started: $(date) ---" >> $PROJECT_DIR/logs/cron.log
$NODE_BIN main.js >> $PROJECT_DIR/logs/cron.log 2>&1
echo "--- Cron Task Finished: $(date) ---" >> $PROJECT_DIR/logs/cron.log