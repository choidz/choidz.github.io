# Docker `bind: address already in use` 오류 해결하기

Docker 컨테이너를 실행하거나 Compose 서비스를 올리려는데 `port is already allocated` 또는 `bind: address is already in use` 오류가 발생할 수 있습니다. 대부분은 컨테이너가 호스트의 특정 포트를 사용하려고 했지만, 이미 다른 프로세스나 컨테이너가 그 포트를 점유하고 있는 경우입니다.

![Docker bind address already in use 해결 기술 다이어그램](/images/posts/docker-bind-address-already-in-use-오류-해결하기-00-generated.svg)

이 글에서는 먼저 포트 매핑 구조를 확인하고, 실행 중인 컨테이너와 호스트 프로세스를 구분해 살펴봅니다. 점유자를 확인한 다음에는 불필요한 프로세스만 정리하거나 호스트 포트를 변경해 해결하고, 같은 충돌이 반복되지 않도록 설정을 점검합니다.

## 증상과 오류 메시지

오류는 `docker run`이나 `docker compose up`으로 서비스를 시작하는 시점에 나타납니다. 로그에 표시된 `0.0.0.0:8080` 같은 값은 컨테이너 내부 포트가 아니라 호스트에서 바인딩하려는 주소와 포트일 수 있으므로, 우선 오류에 나온 포트 번호를 기록해 두세요.

Docker 공식 문서에는 `Bind for 0.0.0.0:8080 failed: port is already allocated`와 `listen tcp:0.0.0.0:8080: bind: address is already in use`가 대표적인 메시지로 안내되어 있습니다. [Docker Desktop 문제 해결 문서](https://docs.docker.com/desktop/troubleshoot-and-support/troubleshoot/topics/)도 원인으로 다른 애플리케이션의 포트 사용과 이전에 종료되지 않은 컨테이너를 들고 있습니다.

```text
Error response from daemon: driver failed programming external connectivity on endpoint ...
Bind for 0.0.0.0:8080 failed: port is already allocated
```

여기서 중요한 점은 컨테이너 안의 서비스 포트와 호스트 포트가 서로 다를 수 있다는 것입니다. 예를 들어 `8080:80` 매핑이라면 앞의 `8080`이 호스트 포트이고 뒤의 `80`이 컨테이너 포트이므로, 충돌 여부를 확인할 때는 앞쪽 값을 기준으로 보세요.

```text
HOST_PORT:CONTAINER_PORT
8080:80
```

## 원인: 호스트 포트를 이미 누군가 사용 중

Docker의 `-p` 또는 Compose의 `ports` 설정은 컨테이너 포트를 호스트 주소와 포트에 연결합니다. 호스트 포트가 이미 다른 프로그램의 리스닝 포트로 사용 중이거나, 다른 Docker 컨테이너가 같은 포트로 게시되어 있으면 새 바인딩이 실패합니다. 포트 게시가 호스트의 주소에 매핑되는 방식은 [Docker 포트 게시 및 매핑 문서](https://docs.docker.com/engine/network/port-publishing/)에서 확인할 수 있습니다.

`-p 8080:80`에서는 호스트의 8080번 포트가 컨테이너의 80번 포트로 연결됩니다. 따라서 컨테이너 안에서 서비스를 80번 포트로 실행 중인 것은 그 자체로 충돌 원인이 아니며, 다른 호스트 프로세스가 8080번을 점유하는지가 핵심입니다.

```bash
docker run -p 8080:80 nginx
```

포트가 점유된 주체는 Docker 컨테이너일 수도 있고 Docker 외부의 애플리케이션일 수도 있습니다. 따라서 `docker ps`에서 실행 중인 컨테이너만 확인하고 끝내지 말고, 필요하면 운영체제의 네트워크 도구로 호스트 프로세스도 따로 확인해야 합니다.

## 확인 명령어: 컨테이너와 호스트를 구분하기

먼저 Docker가 실행 중인 컨테이너에 게시한 포트를 확인합니다. 일반 `docker run`으로 띄운 컨테이너뿐 아니라 Compose 프로젝트의 서비스도 함께 살펴보면, 이미 실행 중인 개발 환경이나 다른 프로젝트가 포트를 차지하는지 파악하는 데 도움이 됩니다.

```bash
docker ps
docker ps -a
docker compose ps
```

`docker ps`는 실행 중인 컨테이너를 보여주고, `docker ps -a`는 중지된 컨테이너까지 포함합니다. Compose 프로젝트라면 `docker compose ps`에서 서비스 상태와 게시 포트를 확인할 수 있으며, 이 명령의 목록은 기본적으로 실행 중인 컨테이너를 보여줍니다. 자세한 내용은 [docker compose ps 문서](https://docs.docker.com/reference/cli/docker/compose/ps/)를 참고하세요.

컨테이너별 포트 매핑을 별도로 확인하려면 컨테이너 이름이나 ID를 사용합니다. 이 결과에 오류에서 본 호스트 포트가 나타난다면, 해당 컨테이너가 이미 매핑을 사용 중일 가능성이 있습니다.

```bash
docker port <컨테이너_이름_또는_ID>
```

Docker 컨테이너에서 점유자를 찾지 못했다면 호스트의 다른 프로세스를 확인합니다. Windows PowerShell에서는 Docker Desktop 문서에 안내된 `netstat` 명령으로 리스닝 포트와 PID를 확인할 수 있고, 다른 운영체제에서는 해당 환경에서 제공하는 포트·리스닝 프로세스 조회 도구를 사용하세요.

```powershell
netstat -aon | find /i "listening "
```

Windows 결과의 오른쪽 열에는 PID가 표시됩니다. 이 명령은 리스닝 중인 포트와 PID를 확인하는 단계이며, PID가 가리키는 프로세스가 무엇인지 확인한 후에 종료 여부를 결정해야 합니다. 프로세스 확인 방법에 관한 안내는 [Docker Desktop 문제 해결 문서](https://docs.docker.com/desktop/troubleshoot-and-support/troubleshoot/topics/)에 있습니다.

## 해결 절차: 점유자를 확인한 뒤 포트 해제 또는 변경

점유자가 Docker 컨테이너라면 컨테이너 이름과 서비스가 현재 작업에 필요한지 먼저 확인합니다. 더 이상 필요 없는 컨테이너라면 해당 컨테이너를 정상적으로 중지하고 다시 실행해 보세요. 다른 서비스가 사용하는 중이라면 무작정 중지하지 말고, 포트 변경이 적절한지 확인하는 편이 안전합니다.

```bash
docker stop <컨테이너_이름_또는_ID>
```

Compose 프로젝트의 서비스를 내릴 때는 프로젝트와 영향을 받는 리소스를 확인하고 `docker compose down`을 사용할 수 있습니다. 이 명령은 Compose가 만든 컨테이너와 네트워크 등을 정리하므로, 공유 환경이나 지속 데이터가 있는 프로젝트에서는 실행 전에 제거 범위를 살펴보세요. `down`의 동작은 [docker compose down 문서](https://docs.docker.com/reference/cli/docker/compose/down/)에 설명되어 있습니다.

```bash
docker compose down
```

다른 애플리케이션이 포트를 사용 중이지만 종료할 수 없다면, Docker가 사용할 호스트 포트를 바꿉니다. 예를 들어 컨테이너 내부의 80번 포트는 유지하면서 호스트 포트를 8081로 바꾸면, 접속 주소도 기존 포트 대신 새 호스트 포트를 사용하게 됩니다.

```bash
docker run -p 8081:80 nginx
```

Compose 파일에서도 같은 원칙으로 호스트 쪽 포트만 조정할 수 있습니다. 아래 예시는 호스트의 8081번 포트를 컨테이너의 80번 포트에 연결합니다. Compose 포트 선언의 문법과 호스트 IP 지정 방식은 Compose 서비스 포트 문서에서 확인할 수 있습니다.

```yaml
services:
  web:
    ports:
      - "8081:80"
```

개발 중 서비스에 호스트에서만 접근하면 된다면, 노출 범위를 줄이도록 루프백 주소를 명시할 수 있습니다. 다만 이미 같은 루프백 주소와 포트를 사용하는 프로세스가 있다면 이 설정만으로 충돌이 해결되지는 않습니다. 사용 가능한 포트를 선택하는 것이 우선입니다.

```bash
docker run -p 127.0.0.1:8081:80 nginx
```

## 흔한 실수: 컨테이너 포트만 바꾸거나 무작정 종료하기

`8080:80`에서 뒤의 `80`만 바꾸고 오류가 계속되는 경우가 있습니다. 충돌한 포트가 앞의 호스트 포트인 8080이라면, 컨테이너 내부 포트만 바꿔도 호스트의 8080번을 요청하는 설정은 그대로 남아 있으므로 문제를 해결하지 못할 수 있습니다.

또한 `docker ps`에 컨테이너가 보이지 않는다고 해서 포트가 비어 있다고 단정해서는 안 됩니다. Docker Desktop의 공식 안내는 다른 애플리케이션도 원인일 수 있다고 명시하므로, Docker 컨테이너 목록과 운영체제의 리스닝 프로세스 결과를 함께 확인해야 합니다.

```text
# 포트 매핑의 앞쪽은 호스트, 뒤쪽은 컨테이너 포트입니다.
8081:80
```

PID만 확인한 뒤 어떤 프로그램인지 모른 채 종료하는 것도 피해야 합니다. 데이터베이스, 프록시, 다른 개발 서버처럼 필요한 프로세스를 종료하면 별도의 장애가 생길 수 있으므로, PID의 소유 프로세스를 확인하고 팀의 실행 환경이나 서비스 목적을 고려해 조치하세요.

```text
확인할 항목
- 오류에 표시된 호스트 포트
- Docker 포트 매핑 결과
- 호스트에서 해당 포트를 사용하는 프로세스
- 프로세스를 중지해도 되는지, 아니면 호스트 포트를 바꿔야 하는지
```

## 재발 방지: 포트 매핑을 명시하고 실행 상태를 확인하기

프로젝트마다 같은 호스트 포트를 고정해 두면 여러 개발 환경을 동시에 실행할 때 충돌하기 쉽습니다. Compose 파일에서 프로젝트별 호스트 포트를 정하고, 실행 전후에 `docker compose ps`로 실제 매핑을 확인하는 습관을 들이면 설정과 현재 상태의 차이를 빨리 찾을 수 있습니다.

호스트에 서비스 포트를 공개할 필요가 없다면 게시 설정을 꼭 필요한 범위로 제한합니다. Docker는 호스트 IP를 생략한 포트 게시를 기본적으로 모든 호스트 주소에 바인딩할 수 있다고 안내하므로, 로컬 개발 전용 서비스에는 `127.0.0.1` 지정이 적절한지 검토하세요. [Docker 포트 게시 및 매핑 문서](https://docs.docker.com/engine/network/port-publishing/)에는 루프백 주소로 게시하는 예시와 접근 범위에 대한 설명이 있습니다.

```yaml
services:
  web:
    ports:
      - "127.0.0.1:8081:80"
```

문제가 반복된다면 오류 메시지의 포트 번호, 당시 실행한 Docker 명령, `docker ps` 또는 `docker compose ps` 결과, 호스트에서 확인한 프로세스를 함께 기록해 두세요. 이 정보를 남기면 충돌이 컨테이너 간 문제인지, 호스트 애플리케이션과의 문제인지 빠르게 분류하고 불필요한 프로세스 종료를 피할 수 있습니다.

정리하면, 오류에 나온 호스트 포트를 확인하고 Docker 컨테이너와 호스트 프로세스를 각각 조사한 뒤, 실제 점유자를 안전하게 중지하거나 호스트 포트를 변경하면 됩니다. 포트 매핑에서 호스트 포트와 컨테이너 포트를 구분하는 것이 이 문제를 해결하는 가장 중요한 출발점입니다.

## 참고한 자료

- [Troubleshoot topics for Docker Desktop](https://docs.docker.com/desktop/troubleshoot-and-support/troubleshoot/topics/)
- [Port publishing and mapping](https://docs.docker.com/engine/network/port-publishing/)
- [docker compose ps](https://docs.docker.com/reference/cli/docker/compose/ps/)
- [docker compose down](https://docs.docker.com/reference/cli/docker/compose/down/)
