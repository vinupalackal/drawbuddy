# Product browser acceptance
Web inventory 5f7bd1c7892a0267d9183f3e4a36e7999e926252fbd48974921b9357f946f26a
- PASS release-bundle-validation
- PASS local-server-startup
- PASS http-entry-point
- PASS required-assets
## chrome
- PASS browser-launch
- PASS browser-session
- PASS page-navigation
- PASS flutter-bootstrap
- PASS application-readiness
- PASS initial-semantic-interaction
- PASS theme-switching
- PASS startup-theme
- PASS draw-save
- PASS tools-history-layers
- PASS save-failure-retry
- FAIL image-exports — page.evaluate: Target page, context or browser has been closed
- NOT_RUN reload-reopens
- NOT_RUN competing-tab
- NOT_RUN project-management
- NOT_RUN editable-backup-import
- NOT_RUN predecessor-recovery
- NOT_RUN responsive
Run failure — page.evaluate: Target page, context or browser has been closed
## safari
- PASS browser-launch
- PASS browser-session
- PASS page-navigation
- PASS flutter-bootstrap
- PASS application-readiness
- PASS initial-semantic-interaction
- FAIL theme-switching — POST /session/[session]/execute/async HTTP 404: no such window
- FAIL startup-theme — POST /session/[session]/execute/async HTTP 404: no such window
- NOT_RUN draw-save
- NOT_RUN tools-history-layers
- NOT_RUN save-failure-retry
- NOT_RUN image-exports
- NOT_RUN reload-reopens
- NOT_RUN competing-tab
- NOT_RUN project-management
- NOT_RUN editable-backup-import
- NOT_RUN predecessor-recovery
- NOT_RUN responsive
Run failure — POST /session/[session]/execute/async HTTP 404: no such window
Cleanup failure — DELETE /session/[session] HTTP 404: invalid session id
