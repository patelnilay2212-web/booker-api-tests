pipeline {
    agent any

    environment {
        BOOKER_USER = credentials('booker-user')
        BOOKER_PASS = credentials('booker-pass')
    }

    stages {
        stage('Install') {
            steps {
                bat 'node --version'
                bat 'npm ci'
            }
        }
        stage('Smoke tests') {
            steps {
                withEnv(['PLAYWRIGHT_JUNIT_OUTPUT_NAME=smoke.xml']) {
                    bat 'npx playwright test --grep @smoke --reporter=list,junit'
                }
            }
        }
        stage('Regression tests') {
            steps {
                withEnv(['PLAYWRIGHT_JUNIT_OUTPUT_NAME=regression.xml']) {
                    bat 'npx playwright test --grep @regression --reporter=list,junit'
                }
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: '*.xml'
        }
    }
}