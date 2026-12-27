# Elasticsearch와 Kibana: 설치부터 데이터 조작까지

---

**📋 목차**

1\. Kibana 설치 및 설정

2\. Elasticsearch와 Kibana 연동

3\. Dev Tools를 이용한 데이터 조작(CRUD)

4\. 검색 기능 활용하기

**Kibana 설치 및 설정**

Kibana는 Elasticsearch의 시각화 도구로, 데이터를 효과적으로 분석하고 관리할 수 있게 해줍니다. 먼저 시스템에 맞는 방식으로 설치합니다.

**Linux(Ubuntu) 설치:**

```bash
wget -qO - https://artifacts.elastic.co/GPG-KEY-elasticsearch | sudo gpg --dearmor -o /usr/share/keyrings/elasticsearch-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/elasticsearch-keyring.gpg] https://artifacts.elastic.co/packages/8.x/apt stable main" | sudo tee /etc/apt/sources.list.d/elastic-8.x.list
sudo apt-get update
sudo apt-get install elasticsearch kibana
```

**Mac 설치:**

```bash
# Apple Silicon 기준이며, Intel Mac은 aarch64를 x86_64로 바꿉니다.
curl -O https://artifacts.elastic.co/downloads/kibana/kibana-8.17.0-darwin-aarch64.tar.gz
tar -xzf kibana-8.17.0-darwin-aarch64.tar.gz
cd kibana-8.17.0
```

설치 후 Kibana 설정 파일을 수정해야 합니다. Linux의 경우 다음 명령어로 설정 파일을 엽니다:

```bash
sudo vi /etc/kibana/kibana.yml
```

설정 파일에서 다음 항목들을 확인하고 수정합니다:

• server.port: 기본값 5601 확인

• server.host: localhost에서 0.0.0.0으로 변경

• elasticsearch.hosts: ["http://localhost:9200"] 주석 해제

변경 후 저장합니다(ESC → :wq).

> Elasticsearch 8 이상은 보안(HTTPS와 로그인)이 기본으로 켜져 있습니다. 이 글의 `http://localhost:9200` 예시는 보안을 끈 로컬 실습 환경 기준입니다. 외부에서 접속할 수 있는 서버에서는 보안을 끄지 마세요.

**Elasticsearch와 Kibana 연동**

Elasticsearch와 Kibana를 연동하려면 두 서비스가 같은 버전이어야 합니다. 실행 순서도 중요한데, **반드시 Elasticsearch를 먼저 실행한 후 Kibana를 실행** 해야 합니다.

**서비스 실행 및 상태 확인:**

```bash
sudo systemctl start elasticsearch
sudo systemctl status elasticsearch
curl http://localhost:9200

sudo systemctl start kibana
sudo systemctl status kibana
```

Kibana가 정상 실행되면 http://localhost:5601 에 접속할 수 있습니다. 만약 Elasticsearch가 실행 중이지 않으면 연결 오류 메시지가 표시됩니다.

**Docker를 이용한 설치:**

Docker를 사용하면 더 간단하게 설정할 수 있습니다. docker-compose-kibana.yml 파일을 생성합니다:

```yaml
# 로컬 실습용 설정입니다. 운영 환경에서는 보안을 켜야 합니다.
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.17.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - ES_JAVA_OPTS=-Xms1g -Xmx1g
    ports:
      - "127.0.0.1:9200:9200"

  kibana:
    image: docker.elastic.co/kibana/kibana:8.17.0
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
    ports:
      - "127.0.0.1:5601:5601"
    depends_on:
      - elasticsearch
```

그 후 다음 명령어로 실행합니다:

```bash
docker compose -f docker-compose-kibana.yml up -d
docker compose -f docker-compose-kibana.yml ps
```

**Dev Tools를 이용한 데이터 조작(CRUD)**

Kibana의 Dev Tools는 강력한 콘솔 인터페이스입니다. 왼쪽 메뉴에서 Management > Dev Tools로 접근할 수 있습니다. 왼쪽 창에 쿼리를 입력하면 오른쪽 창에 JSON 형식의 결과가 표시됩니다.

**Index 관리:**

```text
# 생성
PUT /products

# 목록 조회
GET /_cat/indices?v

# 삭제
DELETE /products
```

**Document 생성 및 조회:**

```text
PUT /products/_doc/1
{
  "name": "keyboard",
  "price": 50000
}

GET /products/_doc/1
```

**Document 수정:**

```text
# price 필드가 사라지고 name만 남습니다.
PUT /products/_doc/1
{
  "name": "mechanical keyboard"
}
```

PUT을 사용하면 전체 필드를 덮어쓰게 됩니다. 일부 필드만 수정하려면 POST와 _update를 사용합니다:

```text
POST /products/_update/1
{
  "doc": {
    "price": 45000
  }
}
```

**대량 데이터 삽입:**

벌크 API(_bulk)를 사용하면 여러 문서를 한 번에 삽입할 수 있습니다:

```text
POST /products/_bulk
{ "index": { "_id": "2" } }
{ "name": "mouse", "price": 20000 }
{ "index": { "_id": "3" } }
{ "name": "monitor", "price": 300000 }
```

**검색 기능 활용하기**

Elasticsearch는 강력한 검색 기능을 제공합니다. 검색은 QueryDSL(Query Domain Specific Language)을 사용하며 JSON 형식으로 작성됩니다.

**URI 검색 방식:**

```text
GET /products/_search?q=name:mouse
```

**JSON Body 검색 방식 (권장):**

```text
GET /products/_search
{
  "query": {
    "match": {
      "name": "mouse"
    }
  }
}
```

JSON 방식이 더 복잡한 쿼리를 작성할 수 있어 실무에서 많이 사용됩니다.

**멀티테넌시 (여러 Index 통합 검색):**

여러 개의 Index를 한 번에 검색할 수 있습니다. 특히 시간별로 생성되는 로그 데이터에 유용합니다:

```text
# 쉼표로 나열
GET /logs-2025-10,logs-2025-11/_search

# 와일드카드 사용
GET /logs-2025-*/_search
{
  "query": {
    "match": {
      "message": "error"
    }
  }
}
```

Elasticsearch는 NoSQL 데이터베이스로서 스키마 자유로운 특징을 가지고 있습니다. 이는 데이터 구조를 동적으로 변경할 수 있게 해주어 유연한 데이터 관리를 가능하게 합니다. Kibana의 Dev Tools를 활용하면 이러한 기능들을 쉽게 테스트하고 실행할 수 있습니다.

#Elasticsearch #Kibana #DevTools #검색엔진 #데이터분석

[원문 보기](https://blog.naver.com/choidz_/224084914774?fromRss=true&trackingCode=rss)
