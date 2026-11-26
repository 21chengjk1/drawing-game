# Stage 1: Build React + Vite frontend
FROM node:22-alpine AS client-build
WORKDIR /src/client

COPY client/package.json client/package-lock.json ./
RUN npm ci

COPY client/ ./
RUN npm run build

# Stage 2: Build and publish ASP.NET Core backend with bundled frontend
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS server-build
WORKDIR /src/server

COPY server/server.csproj ./
RUN dotnet restore

COPY server/ ./
COPY --from=client-build /src/client/dist ./wwwroot
RUN dotnet publish -c Release -o /app/publish --no-restore

# Stage 3: Lean runtime image
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

COPY --from=server-build /app/publish ./

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "server.dll"]
