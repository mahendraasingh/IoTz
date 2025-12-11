#include "main.h"

volatile uint8_t debounceFlag = 0;

int main(void){

	// Enable the CLOCK pins
	RCC->AHB1ENR |= (1 << 0);      // GPIOA
	RCC->AHB1ENR |= (1 << 1);      // GPIOB
	RCC->APB2ENR |= (1 << 14);     // SYSCFG