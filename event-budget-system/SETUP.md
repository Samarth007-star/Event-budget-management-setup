# Eclipse Setup & Run Guide

## 1. Prerequisites
Install these on your machine first:
- **JDK 17** — verify with `java -version`
- **MySQL 8.x** running on `localhost:3306` with user `root` / password `root`
  - The schema `event_budget_db` is auto-created on first start (no manual SQL needed).
- **Eclipse IDE for Enterprise Java and Web Developers** (2023-12 or newer)
- **Maven** — bundled with Eclipse, no separate install needed
- **Lombok plugin for Eclipse** — see step 4 below

## 2. Unzip the project
Extract `event-budget-system.zip` to any folder, e.g. `C:\workspace\event-budget-system`.

## 3. Import into Eclipse
1. Open Eclipse.
2. **File → Import… → Maven → Existing Maven Projects** → **Next**.
3. Click **Browse…** and select the extracted `event-budget-system` folder.
4. Eclipse will detect `pom.xml`. Click **Finish**.
5. Wait for Maven to download dependencies (status bar bottom-right). First run can take a few minutes.

## 4. Install Lombok in Eclipse (one-time)
The project uses Lombok annotations (`@Data`, `@Builder`, etc.). Eclipse needs the Lombok agent to recognise them.

1. Go to <https://projectlombok.org/download> and download `lombok.jar`.
2. Run it: `java -jar lombok.jar`
3. The installer auto-detects Eclipse. Click **Install / Update**.
4. Restart Eclipse.
5. In the project, right-click → **Maven → Update Project…** → check the project → **OK**.

## 5. Configure the database
Open `src/main/resources/application.properties` if you need to change credentials:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/event_budget_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=root
```
The database `event_budget_db` is created automatically by MySQL on first startup. All tables are created by Hibernate (`spring.jpa.hibernate.ddl-auto=update`).

## 6. Run the application
1. In **Project Explorer**, expand `src/main/java` → `com.event.budget.management`.
2. Right-click `EventBudgetManagementApplication.java` → **Run As → Java Application**.
3. The console should show:
   ```
   Tomcat started on port 8080
   Started EventBudgetManagementApplication in X.XXX seconds
   Seeded default ADMIN user 'admin'
   Seeded default MANAGER user 'manager'
   Seeded default COORDINATOR user 'coordinator'
   ```
4. The API is now live at **http://localhost:8080**

## 7. Verify with Postman
See `POSTMAN.md` for ready-to-use sample requests.

Quick smoke test (login as admin):
```
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```
You should get back a JSON with a `token`. Use that as `Authorization: Bearer <token>` for all other requests.

## 8. Common issues

| Problem | Fix |
|---------|-----|
| `Access denied for user 'root'@'localhost'` | Update `spring.datasource.password` in `application.properties` to your real MySQL password. |
| `Communications link failure` | Make sure MySQL service is actually running (Windows Services / `brew services list`). |
| Lombok methods like `getId()` show as red errors | Lombok plugin not installed in Eclipse. Repeat step 4. |
| Port 8080 already in use | Change `server.port=8080` in `application.properties` to e.g. `9090`. |
| `uploads` folder missing | It is auto-created on first run in the project root. |
