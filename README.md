# Maxim Games Discord Server Web

mgdsw is the web client for the MGDS community platform. It will provide a
browser interface for content and services available through
[mgdsc](https://github.com/mgds-org/mgdsc), the MGDS backend.

## Status

The project is currently in the design phase. Work is focused on the
website's visual design and layout. The frontend and its integration
with mgdsc are not yet complete.

## Planned functionality

The website is intended to let community members:

- Browse and search published maps, worlds, and guides.
- Find download links for available content.
- Check the availability of Minecraft servers.

User submissions and moderation may be added later. Planned functionality
is not necessarily implemented or available yet.

## Architecture

mgdsw is a separate client of the mgdsc HTTP API. It will handle the
website's interface and user interactions, while mgdsc will provide
shared data and application logic.

The planned deployment uses nginx to serve the frontend's static files
and proxy API requests to mgdsc. This would allow the website to use a
relative API path such as `/api` without exposing the backend directly
to the browser.

The deployment configuration is not finalized.