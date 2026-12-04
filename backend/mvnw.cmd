@ECHO OFF
SETLOCAL EnableExtensions

REM mvnw.cmd - FasoHoops.BF Maven Wrapper (Windows)
REM Uses Maven 3.9.16 from local .m2/wrapper cache.
REM Overrides JAVA_HOME to Temurin JDK 25.

SET "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-25.0.4.101-hotspot"
SET "PATH=%JAVA_HOME%\bin;%SystemRoot%\system32;%SystemRoot%;%SystemRoot%\System32\Wbem"

SET "MVN_CMD=C:\Users\azili\.m2\wrapper\dists\apache-maven-3.9.16\0daed3be3ebd1c706f0e69e8b07c6b73f5cc4ea3dfce72a8d0ec2e849ca2ddb0\bin\mvn.cmd"

IF NOT EXIST "%MVN_CMD%" (
  ECHO ERROR: Maven not found at %MVN_CMD%
  EXIT /B 1
)

CALL "%MVN_CMD%" %*
SET ERROR_CODE=%ERRORLEVEL%

ENDLOCAL
EXIT /B %ERROR_CODE%
